-- Safety timer: her exact location, only when she chooses to share it with this timer.
-- Encrypted by the checkin function (same key as the trusted people's numbers, CHECKIN_SECRET),
-- updated to her latest position while the app is open, and gone with the row: the row is deleted
-- when she taps "I am OK" or as soon as the alert has been sent (checkin-tick).
alter table public.checkins add column location_sealed text;
