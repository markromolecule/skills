# Cache Guide

Store API responses in memory for up to 60 seconds.

## Usage

```bash
CACHE_TTL_MS=60000 pnpm start
```

- Set `CACHE_TTL_MS=0` to disable caching during local tests.
- Responses larger than 1 MB bypass the cache.
