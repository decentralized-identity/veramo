import { OpenAPIV3 } from 'openapi-types'
import { IAgent } from '@veramo/core-types'

/**
 * This method can be used to generate an OpenAPIv3 schema to describe how the methods of a Veramo agent can be called
 * remotely.
 *
 * @param agent - The agent whose schema needs to be interpreted.
 * @param basePath - The base URL
 * @param exposedMethods - The list of method names available through this schema
 * @param name - The name of the agent
 * @param version - The version of the agent
 *
 * @public
 */
export const getOpenApiSchema = (
  agent: IAgent,
  basePath: string,
  exposedMethods: Array<string>,
  name?: string,
  version?: string,
): OpenAPIV3.Document => {
  const agentSchema = agent.getSchema()

  const paths: OpenAPIV3.PathsObject = {}

  const schemas = {}
  const xMethods: Record<string, any> = {}

  for (const method of exposedMethods) {
    // plugins are not required to provide a schema, so it can be missing for some of the exposed methods
    const methodSchema = agentSchema.components.methods[method]
    // OpenAPI requires a description for every response
    const description = methodSchema?.description ?? method

    const pathItemObject: OpenAPIV3.PathItemObject = {
      post: {
        operationId: method,
        description,
        requestBody: {
          content: {
            'application/json': {
              schema: methodSchema?.arguments ?? { type: 'object' },
            },
          },
        },
        responses: {
          200: {
            // TODO returnType description
            description,
            content: {
              'application/json; charset=utf-8': methodSchema ? { schema: methodSchema.returnType } : {},
            },
          },
          400: {
            description: 'Validation error',
            content: {
              'application/json; charset=utf-8': {
                schema: agentSchema.components.schemas.ValidationError,
              },
            },
          },
        },
      },
    }
    paths[basePath + '/' + method] = pathItemObject
    if (methodSchema) {
      xMethods[method] = methodSchema
    }
  }

  const openApi: OpenAPIV3.Document & { 'x-methods'?: Record<string, any> } = {
    openapi: '3.0.0',
    info: {
      title: name || 'DID Agent',
      version: version || '',
    },
    components: {
      schemas: agent.getSchema().components.schemas,
    },
    paths,
  }

  openApi['x-methods'] = xMethods

  return openApi
}
