import type { APIRoute } from 'astro';
import { markdown, router } from '../../lib/skills';

/** /ai/SKILL.md: the public skill for agents that do not have Laravel Boost. */
export const GET: APIRoute = () => markdown(router());
