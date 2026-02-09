
-- ১. এক্সটেনশন নিশ্চিত করা
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ২. স্টাফ স্যালারি টেবিল তৈরি
CREATE TABLE IF NOT EXISTS public.staff_salaries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    garage_id UUID NOT NULL REFERENCES public.garages(id) ON DELETE CASCADE,
    staff_name TEXT NOT NULL,
    month TEXT NOT NULL,
    base_salary NUMERIC NOT NULL DEFAULT 0,
    advance NUMERIC NOT NULL DEFAULT 0,
    bonus NUMERIC NOT NULL DEFAULT 0,
    overtime NUMERIC NOT NULL DEFAULT 0,
    total_paid NUMERIC NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Paid',
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ৩. কোম্পানি পেমেন্ট টেবিল তৈরি
CREATE TABLE IF NOT EXISTS public.company_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    garage_id UUID NOT NULL REFERENCES public.garages(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    amount NUMERIC NOT NULL DEFAULT 0,
    payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    method TEXT DEFAULT 'Cash',
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ৪. সিকিউরিটি (RLS) পলিসি সেট করা
ALTER TABLE public.staff_salaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_payments ENABLE ROW LEVEL SECURITY;

-- ৫. পলিসি ডিলিট ও রিক্রিয়েট (নিরাপদ উপায়)
DROP POLICY IF EXISTS "Enable all access for salaries" ON public.staff_salaries;
CREATE POLICY "Enable all access for salaries" ON public.staff_salaries FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Enable all access for company_payments" ON public.company_payments;
CREATE POLICY "Enable all access for company_payments" ON public.company_payments FOR ALL USING (true) WITH CHECK (true);

-- ৬. পারমিশন নিশ্চিত করা
GRANT ALL ON public.staff_salaries TO anon, authenticated, service_role;
GRANT ALL ON public.company_payments TO anon, authenticated, service_role;
