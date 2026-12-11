-- Safety timer: her name as her trusted people know her, if she gave one. The timer's SMS is sent by
-- the server, not from her number, so the name tells them who needs help. Encrypted by the checkin
-- function (CHECKIN_SECRET) and deleted with the row on "I am OK" or once the alert is sent.
alter table public.checkins add column from_sealed text;
