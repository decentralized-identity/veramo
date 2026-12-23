import { describe, expect, it } from 'vitest'
import { IAgentPlugin } from '../../../core-types/src/index.js'
import { Agent } from '../../../core/src/index.js'
import { getOpenApiSchema } from '../openApi.js'

const describedSchema = {
  description: 'Does the described thing',
  arguments: { type: 'object', properties: { foo: { type: 'string' } } },
  returnType: { type: 'boolean' },
}
const undescribedSchema = { arguments: { type: 'object' }, returnType: { type: 'string' } }

const pluginWithSchema: IAgentPlugin = {
  methods: { described: async () => true, undescribed: async () => 'ok' },
  schema: {
    components: {
      schemas: {},
      methods: { described: describedSchema, undescribed: undescribedSchema },
    },
  },
}
const pluginWithoutSchema: IAgentPlugin = { methods: { noSchema: async () => true } }

describe('getOpenApiSchema', () => {
  const agent = new Agent({ plugins: [pluginWithSchema, pluginWithoutSchema] })
  const generate = () => getOpenApiSchema(agent, '/agent', agent.availableMethods())

  it('should describe methods of plugins that have no schema', () => {
    const post = generate().paths['/agent/noSchema']?.post
    expect(post).toMatchObject({
      operationId: 'noSchema',
      description: 'noSchema',
      requestBody: { content: { 'application/json': { schema: { type: 'object' } } } },
    })
    expect(post?.responses['200']).toEqual({
      description: 'noSchema',
      content: { 'application/json; charset=utf-8': {} },
    })
  })

  it('should use the method name when the method schema has no description', () => {
    const post = generate().paths['/agent/undescribed']?.post
    expect(post?.description).toEqual('undescribed')
    expect(post?.responses['200']).toEqual({
      description: 'undescribed',
      content: { 'application/json; charset=utf-8': { schema: undescribedSchema.returnType } },
    })
  })

  it('should use the method schema when it is complete', () => {
    const post = generate().paths['/agent/described']?.post
    expect(post).toMatchObject({
      description: describedSchema.description,
      requestBody: { content: { 'application/json': { schema: describedSchema.arguments } } },
    })
    expect(post?.responses['200']).toEqual({
      description: describedSchema.description,
      content: { 'application/json; charset=utf-8': { schema: describedSchema.returnType } },
    })
  })

  it('should list only methods that have a schema in x-methods', () => {
    expect((generate() as any)['x-methods']).toStrictEqual({
      described: describedSchema,
      undescribed: undescribedSchema,
    })
  })
})
