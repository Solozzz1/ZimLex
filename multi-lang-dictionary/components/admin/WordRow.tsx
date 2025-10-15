import React from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';

interface Word {
    id: number;
    lemma: string;
    pos: string | null;
    glossary: string | null;
    createdAt: Date | string;
    translations: Array<{
        id: number;
        text: string;
        language: {
            id: number;
            name: string;
            code: string;
        };
    }>;
}

interface WordRowProps {
    word: Word;
    onEdit: (word: Word) => void;
    onDelete: (wordId: number) => void;
}

export const WordRow: React.FC<WordRowProps> = ({ word, onEdit, onDelete }) => {
    return (
        <tr className="hover:bg-gray-50 transition-colors">
            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {word.lemma}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {word.pos || 'N/A'}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                    {word.glossary || 'general'}
                </span>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                    {word.translations.length}
                </span>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {new Date(word.createdAt).toLocaleDateString()}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div className="flex gap-3">
                    <button
                        onClick={() => onEdit(word)}
                        className="flex items-center gap-1 text-blue-600 hover:text-blue-900 transition-colors"
                        title="Edit word"
                    >
                        <FaEdit className="w-4 h-4" />
                        Edit
                    </button>
                    <button
                        onClick={() => onDelete(word.id)}
                        className="flex items-center gap-1 text-red-600 hover:text-red-900 transition-colors"
                        title="Delete word"
                    >
                        <FaTrash className="w-4 h-4" />
                        Delete
                    </button>
                </div>
            </td>
        </tr>
    );
};

