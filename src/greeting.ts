/** Fills in the greeting. Kept free of Obsidian imports so it can be unit tested. */
export const renderGreeting = (template: string, title: string): string =>
  template.replaceAll("{{title}}", () => title);
