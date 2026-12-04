import { Colors } from './colors';
import { FontFamily } from './FontConstants';

/** Text styles for the signed-in app, from the design's type scale. Spread one into a style. */
export const Type = {
  /** A block's title: a card's title, a home section's title, the name on the home header. */
  section: { fontFamily: FontFamily.medium, fontSize: 16, lineHeight: 24, color: Colors.inkStrong },
  /** The quiet label over a group, outside its card. */
  sectionLabel: { fontFamily: FontFamily.medium, fontSize: 14, lineHeight: 20, color: Colors.secondary },
  /** Row and card titles. */
  title: { fontFamily: FontFamily.medium, fontSize: 14, lineHeight: 20, color: Colors.content },
  /** The line under a title, a legend. */
  label: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 16, color: Colors.secondary },
  /** "See all" beside a section label. */
  seeAll: { fontFamily: FontFamily.medium, fontSize: 12, lineHeight: 16, color: Colors.primaryText },
  /** A badge's word. */
  tag: { fontFamily: FontFamily.medium, fontSize: 10, lineHeight: 14, color: Colors.secondary },
  /** Captions: a date block's month or weekday. */
  caption: { fontFamily: FontFamily.regular, fontSize: 10, lineHeight: 14, color: Colors.secondary },
  captionStrong: { fontFamily: FontFamily.medium, fontSize: 10, lineHeight: 14, color: Colors.content },
} as const;
