---
'@veramo/remote-client': patch
'@veramo/data-store-json': patch
---

`getOpenApiSchema` no longer throws when an exposed method has no plugin schema, and `DataStoreJson` now provides the schema of its `IDataStore` methods.
