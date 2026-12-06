import type { ContentItem } from '../types/content';
import { generateFullOytCalendar } from './fullCalendarGenerator';

export const SAMPLE_CONTENT_ITEMS: ContentItem[] = generateFullOytCalendar();
