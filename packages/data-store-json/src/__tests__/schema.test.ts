import { describe, expect, it } from 'vitest'
import { DataStoreJson } from '../data-store-json.js'

describe('DataStoreJson schema', () => {
  it('should describe every method of the plugin', () => {
    const plugin = new DataStoreJson({ notifyUpdate: async () => {} })
    expect(Object.keys(plugin.schema.components.methods).sort()).toEqual(Object.keys(plugin.methods).sort())
  })
})
