# Shivasha Live News

A standalone, mobile-first global news directory inside the Shivasha repository.

## Open locally
Open `public/news/index.html` in a browser. It is a self-contained static page and has no package installation or API-key requirement.

## Current features
- Search channels by name, country and region.
- Filter by region and broadcaster type.
- Official newsroom links and official live/video destinations where available.
- Quick links to Google News, Reuters, AP and BBC.
- Mobile responsive layout.

## Editorial and rights policy
This is a directory, not a rebroadcast service. It links to publishers' official destinations and does not scrape, proxy, record or redistribute protected video. A link labelled “Live / video” may lead to a channel's official video page; it is not a guarantee that a continuous live stream is currently available in every country. Publisher availability, regional restrictions and rights apply.

## Coverage and completeness
The first catalogue is a curated starting set, not a claim to include every news channel on Earth. The global broadcast landscape changes frequently and includes local, regional, language-specific, community and digital-only publishers. Additions should be verified against the publisher's official website and official video account before being listed. Avoid unofficial stream mirrors.

## Architecture
The page is isolated at `/news/` under the existing Shivasha frontend's public assets. It does not change the main React application, API, database, authentication or deployment configuration. It can later be connected to Shivasha Shared Core / CIAM after that integration is designed and approved.
