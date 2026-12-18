alter table public.reviews
  rename column attendance to reliability;

alter table public.reviews
  rename constraint reviews_attendance_check to reviews_reliability_check;

comment on column public.reviews.reliability is
  'Manager-entered 1–5 reliability rating for the monthly review.';
