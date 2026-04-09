export const executeCommand = (intent: string, args: any): string => {
  console.log(`[Jarvis Executor] Intent: ${intent}`, args);

  switch (intent) {
    case 'openUrl':
      if (args.url) {
        window.open(args.url, '_blank');
        return `I have opened ${args.url} as requested.`;
      }
      return 'I could not find the URL to open.';

    case 'searchGoogle':
      if (args.query) {
        window.open(`https://www.google.com/search?q=${encodeURIComponent(args.query)}`, '_blank');
        return `I have performed a search for ${args.query}.`;
      }
      return 'I need a query to search for.';

    case 'playMusic':
      const query = args.query || args.genre || 'electronic music';
      window.open(`https://music.youtube.com/search?q=${encodeURIComponent(query)}`, '_blank');
      return `Playing ${query} on YouTube Music.`;
      
    case 'calculate':
      // Just an example of local fallback logic
      return `The calculation result is ${args.result}`;

    default:
      return 'Command executed locally.';
  }
};
