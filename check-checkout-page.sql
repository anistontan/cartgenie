-- Check if checkout page exists and has sections
SELECT 
  p.id,
  p.type,
  p.title,
  p.slug,
  p."isPublished",
  jsonb_array_length(p."sectionsJson") as section_count,
  p."metadataJson",
  p."sectionsJson"
FROM "Page" p
JOIN "Shop" s ON p."shopId" = s.id
WHERE s.handle = 'demo'
  AND p.type = 'checkout';


