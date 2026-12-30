-- Pasted CV text is stored as a text file, which the bucket in 001 refused.
-- Safe to run more than once.
update storage.buckets
set allowed_mime_types = array[
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
  'text/plain'
]
where id = 'candidate-documents';
