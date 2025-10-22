class TemplateService {
  private cache = new Map<string, string>();

  async loadTemplate(templateName: string): Promise<string> {
    if (this.cache.has(templateName)) {
      return this.cache.get(templateName)!;
    }

    try {
      const response = await fetch(`/src/templates/${templateName}`);
      if (!response.ok) {
        throw new Error(`Failed to load template: ${templateName}`);
      }
      
      const template = await response.text();
      this.cache.set(templateName, template);
      return template;
    } catch (error) {
      console.error(`Error loading template ${templateName}:`, error);
      throw error;
    }
  }

  render(template: string, data: Record<string, any> = {}): string {
    return template
      .replace(/\{\{(\w+)\}\}/g, (match, key) => {
        return data[key] !== undefined ? String(data[key]) : match;
      })
      .replace(/{{#if (\w+)}}/g, (match, key) => {
        return data[key] ? '' : 'disabled';
      });
  }
}

export const templateService = new TemplateService();