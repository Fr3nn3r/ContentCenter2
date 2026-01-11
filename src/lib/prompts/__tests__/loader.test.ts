import { describe, it, expect } from 'vitest';
import { parseRoleMarkers } from '../loader';

describe('parseRoleMarkers', () => {
  describe('valid role markers', () => {
    it('parses single system message', () => {
      const content = `system:
You are a helpful assistant.`;
      const messages = parseRoleMarkers(content);
      expect(messages).toEqual([
        { role: 'system', content: 'You are a helpful assistant.' }
      ]);
    });

    it('parses single user message', () => {
      const content = `user:
Hello, how are you?`;
      const messages = parseRoleMarkers(content);
      expect(messages).toEqual([
        { role: 'user', content: 'Hello, how are you?' }
      ]);
    });

    it('parses single assistant message', () => {
      const content = `assistant:
I am doing well, thank you!`;
      const messages = parseRoleMarkers(content);
      expect(messages).toEqual([
        { role: 'assistant', content: 'I am doing well, thank you!' }
      ]);
    });

    it('parses multiple messages in sequence', () => {
      const content = `system:
You are a helpful assistant.

user:
What is 2+2?

assistant:
2+2 equals 4.`;
      const messages = parseRoleMarkers(content);
      expect(messages).toHaveLength(3);
      expect(messages[0]).toEqual({ role: 'system', content: 'You are a helpful assistant.' });
      expect(messages[1]).toEqual({ role: 'user', content: 'What is 2+2?' });
      expect(messages[2]).toEqual({ role: 'assistant', content: '2+2 equals 4.' });
    });

    it('handles multiline content within a message', () => {
      const content = `system:
Line one.
Line two.
Line three.`;
      const messages = parseRoleMarkers(content);
      expect(messages).toEqual([
        { role: 'system', content: 'Line one.\nLine two.\nLine three.' }
      ]);
    });

    it('handles complex multi-turn conversation', () => {
      const content = `system:
You are a math tutor.

user:
Help me with algebra.

assistant:
Sure! What problem are you working on?

user:
Solve for x: 2x + 5 = 11`;
      const messages = parseRoleMarkers(content);
      expect(messages).toHaveLength(4);
      expect(messages[0].role).toBe('system');
      expect(messages[1].role).toBe('user');
      expect(messages[2].role).toBe('assistant');
      expect(messages[3].role).toBe('user');
    });
  });

  describe('whitespace handling', () => {
    it('trims whitespace from message content', () => {
      const content = `user:

  Hello with extra spaces

`;
      const messages = parseRoleMarkers(content);
      expect(messages[0].content).toBe('Hello with extra spaces');
    });

    it('ignores content before first role marker', () => {
      const content = `Some preamble text that should be ignored.

system:
The actual system message.`;
      const messages = parseRoleMarkers(content);
      expect(messages).toHaveLength(1);
      expect(messages[0]).toEqual({ role: 'system', content: 'The actual system message.' });
    });

    it('skips empty messages after role marker', () => {
      const content = `system:
Valid message.

user:

assistant:
Another valid message.`;
      const messages = parseRoleMarkers(content);
      expect(messages).toHaveLength(2);
      expect(messages[0].role).toBe('system');
      expect(messages[1].role).toBe('assistant');
    });
  });

  describe('error handling', () => {
    it('throws error when no role markers found', () => {
      const content = 'Just some plain text without any role markers.';
      expect(() => parseRoleMarkers(content)).toThrow('No role markers found in prompt');
    });

    it('throws error for empty string', () => {
      expect(() => parseRoleMarkers('')).toThrow('No role markers found in prompt');
    });

    it('throws error when markers exist but no content follows', () => {
      const content = `system:

user:

assistant:
`;
      expect(() => parseRoleMarkers(content)).toThrow('No role markers found in prompt');
    });
  });

  describe('case sensitivity', () => {
    it('handles lowercase role markers', () => {
      const content = `system:
System message.

user:
User message.

assistant:
Assistant message.`;
      const messages = parseRoleMarkers(content);
      expect(messages).toHaveLength(3);
    });
  });

  describe('preserves content formatting', () => {
    it('preserves code blocks in content', () => {
      const content = `user:
Here is some code:
\`\`\`javascript
const x = 1;
\`\`\``;
      const messages = parseRoleMarkers(content);
      expect(messages[0].content).toContain('```javascript');
      expect(messages[0].content).toContain('const x = 1;');
    });

    it('preserves bullet points and lists', () => {
      const content = `system:
Instructions:
- First item
- Second item
- Third item`;
      const messages = parseRoleMarkers(content);
      expect(messages[0].content).toContain('- First item');
      expect(messages[0].content).toContain('- Second item');
    });
  });
});
