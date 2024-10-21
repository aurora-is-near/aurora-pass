import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { jsonResponse } from "../_shared/json-response.ts"

const API_URL = "https://graphql.datocms.com"
const API_TOKEN = Deno.env.get("DATO_CMS_API_TOKEN")

const fetchAPI = async (query: string) => {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_TOKEN}`,
    },
    body: JSON.stringify({
      query,
    }),
  })

  const json = await res.json()

  if (json.errors) {
    console.error(json.errors)
    throw new Error(`DatoCMS API call failed: ${res.status}`)
  }

  return json.data
}

serve(async () => {
  const { allEcosystemProjects = [] } = await fetchAPI(
    `
      query AllEcosystemProjects {
        allEcosystemProjects(
          orderBy: position_ASC
          filter: {
            showOnAuroraPass: {
              eq: true
            }
          }
        ) {
          id
          name
          website
          slug
          featured: featuredOnAuroraPass
          featuredImage {
            responsiveImage(imgixParams: {fm: jpg, fit: crop, w: 750, h: 750}) {
              src
            }
          }
          logo {
            url
          }
          description
          parentCategories {
            title
          }
          subcategories {
            title
            parentCategory {
              title
            }
          }
        }
      }
    `
  )

  const categories = allEcosystemProjects.reduce((acc: any, project: any) => {
    project.parentCategories.forEach((category: any) => {
      if (!acc[category.title]) {
        acc[category.title] = []
      }

      acc[category.title].push(project)
    })

    return acc
  }, {})

  return jsonResponse(200, { apps: allEcosystemProjects, categories })
})
