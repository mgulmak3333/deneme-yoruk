'use client'

/**
 * This configuration is used for the Sanity Studio that’s mounted on the `\app\studio\[[...tool]]\page.tsx` route
 */

import {visionTool} from '@sanity/vision'
import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'

import {apiVersion, dataset, projectId} from './sanity/env'
import {schema} from './sanity/schemaTypes'
import {structure} from './sanity/structure'
import {yorukAdminTheme} from './sanity/theme'
import {StudioPrimaryIcon, StudioWelcomeNavbar} from './sanity/components/StudioBranding'

export default defineConfig({
  basePath: '/studio',
  projectId,
  dataset,
  icon: StudioPrimaryIcon,
  theme: yorukAdminTheme,
  schema,
  plugins: [
    structureTool({structure}),
    visionTool({defaultApiVersion: apiVersion}),
  ],
  studio: {
    components: {
      navbar: StudioWelcomeNavbar,
    },
  },
})