import { parser as cppParser } from '@lezer/cpp';
import { highlightCode, tagHighlighter, tags } from '@lezer/highlight';
import { parser as pythonParser } from '@lezer/python';
import type { LRParser } from '@lezer/lr';

export interface HighlightToken {
    text: string;
    className: string;
}

const TOKEN_HIGHLIGHTER = tagHighlighter([
    { tag: [tags.comment, tags.lineComment, tags.blockComment, tags.docComment], class: 'text-[#7F848E] italic' },
    { tag: [tags.keyword, tags.controlKeyword, tags.definitionKeyword, tags.moduleKeyword, tags.modifier, tags.operatorKeyword], class: 'text-[#C678DD] font-medium' },
    { tag: [tags.processingInstruction, tags.meta, tags.macroName], class: 'text-[#FF70B0]' },
    { tag: [tags.typeName, tags.className, tags.namespace], class: 'text-[#E5C07B]' },
    { tag: [tags.function(tags.variableName), tags.function(tags.propertyName), tags.labelName], class: 'text-[#61AFEF]' },
    { tag: [tags.string, tags.docString, tags.character, tags.special(tags.string)], class: 'text-[#98C379]' },
    { tag: [tags.escape], class: 'text-[#56B6C2]' },
    { tag: [tags.number, tags.integer, tags.float, tags.bool, tags.null, tags.atom], class: 'text-[#D19A66]' },
    { tag: [tags.operator, tags.arithmeticOperator, tags.logicOperator, tags.compareOperator, tags.updateOperator, tags.angleBracket], class: 'text-[#56B6C2]' },
    { tag: [tags.punctuation, tags.separator, tags.bracket, tags.paren, tags.brace, tags.squareBracket], class: 'text-[#ABB2BF]' },
    { tag: [tags.variableName, tags.propertyName, tags.definition(tags.variableName)], class: 'text-[#E5E7EB]' },
]);

const CPP_ALIASES = new Set(['cpp', 'c++', 'cc', 'cxx', 'c', 'h', 'hpp', 'cpp17', 'cpp20', 'cpp23', 'c11']);
const C_FAMILY_EXTRA = new Set(['rust', 'rs', 'go', 'golang', 'java']);
const PYTHON_ALIASES = new Set(['py', 'python', 'python3', 'pypy3']);

function resolveParser(language: string): LRParser | null {
    const key = language.toLowerCase();
    if (CPP_ALIASES.has(key) || C_FAMILY_EXTRA.has(key)) {
        return cppParser;
    }
    if (PYTHON_ALIASES.has(key)) {
        return pythonParser;
    }
    return null;
}

export function formatLanguageLabel(language: string): string {
    const key = language.toLowerCase();
    if (key === 'c' || key === 'c11') {
        return 'C';
    }
    if (CPP_ALIASES.has(key)) {
        return 'C++';
    }
    if (key === 'pypy3') {
        return 'PyPy 3';
    }
    if (PYTHON_ALIASES.has(key)) {
        return 'Python';
    }
    if (key === 'rust' || key === 'rs') {
        return 'Rust';
    }
    if (key === 'go' || key === 'golang') {
        return 'Go';
    }
    if (key === 'java') {
        return 'Java 17';
    }
    return key ? key.toUpperCase() : 'Kode';
}

export function highlightCodeLines(code: string, language: string): HighlightToken[][] {
    const parser = resolveParser(language);
    if (!parser) {
        return code.split('\n').map((line) => [{ text: line, className: 'text-[#E5E7EB]' }]);
    }

    const lines: HighlightToken[][] = [[]];
    const pushToken = (text: string, className: string): void => {
        lines[lines.length - 1].push({ text, className: className || 'text-[#E5E7EB]' });
    };

    highlightCode(code, parser.parse(code), TOKEN_HIGHLIGHTER, pushToken, () => lines.push([]));
    return lines;
}
