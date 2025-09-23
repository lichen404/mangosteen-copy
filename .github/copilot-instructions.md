# Mangosteen - Personal Finance Tracker

## Architecture Overview

This is a Vue 3 + TypeScript + Vite expense tracking application using JSX syntax instead of SFC templates. The app follows a modular component architecture with Pinia for state management and Vue Router for navigation.

### Key Architectural Decisions

- **JSX over SFCs**: All components use `defineComponent` with JSX render functions, not `.vue` files
- **CSS Modules**: Styling uses `.module.scss` files imported as `s` - e.g., `import s from "./Component.module.scss"`
- **Mock Mode**: Development supports mock data via `pnpm dev:mock` using faker.js in `src/mock/mock.tsx`
- **Custom HTTP Client**: Uses a wrapped axios instance in `src/shared/Http.tsx` with `_mock` parameter support
- **Authentication Guards**: Route protection via Pinia store promises in router beforeEach

## Development Patterns

### Component Structure
```tsx
// Standard component pattern
export const ComponentName = defineComponent({
  props: { /* PropType definitions */ },
  setup: (props, context) => {
    return () => (
      <div class={s.wrapper}>
        {/* JSX content */}
      </div>
    )
  }
})
```

### State Management
- Use Pinia stores in `src/stores/` - see `useMeStore.tsx` for authentication patterns
- Store methods return promises for async operations (e.g., `meStore.mePromise`)

### Form Handling
- Custom form components in `src/shared/Form.tsx` with validation via `src/shared/validate.ts`
- Error handling follows `FormErrors<T>` type pattern with reactive error objects

### API Integration
- HTTP client in `src/shared/Http.tsx` supports mock data via `_mock` parameter
- Mock implementations in `src/mock/mock.tsx` using faker.js
- Type definitions for API responses in `src/env.d.ts` (Resource<T>, Resources<T>)

## Development Commands

- `pnpm dev` - Development server with backend proxy
- `pnpm dev:mock` - Development with mock data (no backend required)
- `pnpm build` - Production build with chunk splitting for echarts/vant/vendor

## Project Structure Notes

- `/layouts` - Page layout components (MainLayout, TimeTabsLayout)
- `/components` - Feature components organized by domain (Item/, statistics/, Tag/, welcome/)
- `/shared` - Reusable UI components and utilities
- `/views` - Route-level page components
- `/stores` - Pinia state management
- Charts use ECharts library with custom wrapper components in `/components/statistics`

## Special Conventions

- Icon system: Custom SVG sprite via `@svgstore` and `src/vite_plugins/svgstore.js`
- Mobile-first: Uses Vant UI library for mobile components
- Date handling: dayjs for date operations
- Chunk optimization: Manual chunks for echarts, vant, and mock code in vite.config.ts