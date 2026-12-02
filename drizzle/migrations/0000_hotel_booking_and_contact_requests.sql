CREATE TABLE public.booking_requests (
 id uuid PRIMARY KEY,
 created_at timestamptz NOT NULL DEFAULT now(),
 arrival date NOT NULL,
 departure date NOT NULL,
 adults integer NOT NULL CHECK (adults BETWEEN 1 AND 20),
 child_ages integer[] NOT NULL DEFAULT '{}',
 room_preference text NOT NULL DEFAULT '',
 board_preference text NOT NULL DEFAULT '',
 extras text NOT NULL DEFAULT '',
 promo_code text NOT NULL DEFAULT '',
 guest_name text NOT NULL CHECK (length(guest_name) BETWEEN 1 AND 100),
 email text NOT NULL CHECK (length(email) BETWEEN 3 AND 255),
 phone text NOT NULL DEFAULT '',
 country text NOT NULL DEFAULT '',
 language text NOT NULL CHECK (language IN ('en','fr','ar')),
 display_currency text NOT NULL CHECK (display_currency IN ('TND','EUR')),
 rate_currency text NOT NULL DEFAULT 'TND' CHECK (rate_currency = 'TND'),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','reviewed','closed')),
 consent boolean NOT NULL CHECK (consent = true)
);
GRANT ALL ON public.booking_requests TO service_role;
ALTER TABLE public.booking_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Server submissions only" ON public.booking_requests FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE INDEX booking_requests_created_at_idx ON public.booking_requests (created_at DESC);
CREATE INDEX booking_requests_email_created_at_idx ON public.booking_requests (email, created_at DESC);
CREATE TABLE public.contact_submissions (
 id uuid PRIMARY KEY,
 created_at timestamptz NOT NULL DEFAULT now(),
 kind text NOT NULL CHECK (kind IN ('hotel','spa','event')),
 guest_name text NOT NULL CHECK (length(guest_name) BETWEEN 1 AND 100),
 email text NOT NULL CHECK (length(email) BETWEEN 3 AND 255),
 message text NOT NULL CHECK (length(message) BETWEEN 1 AND 2000),
 language text NOT NULL CHECK (language IN ('en','fr','ar')),
 consent boolean NOT NULL CHECK (consent = true),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','reviewed','closed'))
);
GRANT ALL ON public.contact_submissions TO service_role;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Server submissions only" ON public.contact_submissions FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE INDEX contact_submissions_created_at_idx ON public.contact_submissions (created_at DESC);
CREATE INDEX contact_submissions_email_created_at_idx ON public.contact_submissions (email, created_at DESC);
CREATE FUNCTION public.validate_hotel_submission() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 NEW.email := lower(trim(NEW.email));
 PERFORM pg_advisory_xact_lock(hashtextextended(TG_TABLE_NAME || NEW.email, 0));
 IF TG_TABLE_NAME = 'booking_requests' THEN
  IF NEW.arrival < CURRENT_DATE OR NEW.departure <= NEW.arrival THEN RAISE EXCEPTION 'Invalid stay dates'; END IF;
  IF cardinality(NEW.child_ages) > 20 OR EXISTS (SELECT 1 FROM unnest(NEW.child_ages) AS age WHERE age IS NULL OR age < 0 OR age > 17) THEN RAISE EXCEPTION 'Invalid child ages'; END IF;
  IF EXISTS (SELECT 1 FROM public.booking_requests WHERE email = NEW.email AND created_at > now() - interval '60 seconds' AND id <> NEW.id) THEN RAISE EXCEPTION 'Submission rate limit'; END IF;
 ELSE
  IF EXISTS (SELECT 1 FROM public.contact_submissions WHERE email = NEW.email AND created_at > now() - interval '60 seconds' AND id <> NEW.id) THEN RAISE EXCEPTION 'Submission rate limit'; END IF;
 END IF;
 RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.validate_hotel_submission() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.validate_hotel_submission() TO service_role;
CREATE TRIGGER validate_booking_request BEFORE INSERT ON public.booking_requests FOR EACH ROW EXECUTE FUNCTION public.validate_hotel_submission();
CREATE TRIGGER validate_contact_submission BEFORE INSERT ON public.contact_submissions FOR EACH ROW EXECUTE FUNCTION public.validate_hotel_submission();