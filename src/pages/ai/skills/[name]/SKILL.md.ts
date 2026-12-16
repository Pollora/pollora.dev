import type { APIRoute, GetStaticPaths } from 'astro';
import { markdown, skills } from '../../../../lib/skills';

export const getStaticPaths = (() =>
	skills.map(({ name, text }) => ({ params: { name }, props: { text } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ text: string }> = ({ props }) => markdown(props.text);
