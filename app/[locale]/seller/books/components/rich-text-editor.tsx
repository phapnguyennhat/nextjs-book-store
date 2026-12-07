"use client";

import {
  BoldIcon,
  Heading2Icon,
  Heading3Icon,
  ItalicIcon,
  ListIcon,
  ListOrderedIcon,
  QuoteIcon,
  Redo2Icon,
  Undo2Icon,
  type LucideIcon,
} from "lucide-react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Tool = {
  key:
    | "bold"
    | "italic"
    | "heading2"
    | "heading3"
    | "bulletList"
    | "orderedList"
    | "blockquote";
  icon: LucideIcon;
};

const TOOLS: Tool[] = [
  { key: "bold", icon: BoldIcon },
  { key: "italic", icon: ItalicIcon },
  { key: "heading2", icon: Heading2Icon },
  { key: "heading3", icon: Heading3Icon },
  { key: "bulletList", icon: ListIcon },
  { key: "orderedList", icon: ListOrderedIcon },
  { key: "blockquote", icon: QuoteIcon },
];

/**
 * WYSIWYG editor that reports HTML ("" when empty). Only produces tags the backend's sanitizer keeps
 * (BookService.HTML): no horizontal rules, headings 2–3 only.
 */
export function RichTextEditor({
  id,
  value,
  onChange,
  onBlur,
  labelledBy,
  describedBy,
  invalid,
  disabled,
}: {
  id: string;
  value: string;
  onChange: (html: string) => void;
  onBlur: () => void;
  labelledBy: string;
  describedBy?: string;
  invalid?: boolean;
  disabled?: boolean;
}) {
  const t = useTranslations("SellerBooks.editor");
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        horizontalRule: false,
        link: { openOnClick: false },
      }),
    ],
    content: value,
    editable: !disabled,
    immediatelyRender: false, // the server has no DOM to render it
    editorProps: {
      attributes: {
        id,
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": labelledBy,
        ...(describedBy && { "aria-describedby": describedBy }),
        "aria-invalid": String(!!invalid),
        class: "min-h-40 px-3 py-2 outline-none",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
    onBlur,
  });

  const state = useEditorState({
    editor,
    selector: ({ editor }) =>
      editor && {
        bold: editor.isActive("bold"),
        italic: editor.isActive("italic"),
        heading2: editor.isActive("heading", { level: 2 }),
        heading3: editor.isActive("heading", { level: 3 }),
        bulletList: editor.isActive("bulletList"),
        orderedList: editor.isActive("orderedList"),
        blockquote: editor.isActive("blockquote"),
        undo: editor.can().undo(),
        redo: editor.can().redo(),
      },
  });

  function run(key: Tool["key"] | "undo" | "redo") {
    if (!editor) return;
    const chain = editor.chain().focus();
    ({
      bold: () => chain.toggleBold(),
      italic: () => chain.toggleItalic(),
      heading2: () => chain.toggleHeading({ level: 2 }),
      heading3: () => chain.toggleHeading({ level: 3 }),
      bulletList: () => chain.toggleBulletList(),
      orderedList: () => chain.toggleOrderedList(),
      blockquote: () => chain.toggleBlockquote(),
      undo: () => chain.undo(),
      redo: () => chain.redo(),
    })[key]().run();
  }

  const button = (
    key: Tool["key"] | "undo" | "redo",
    Icon: LucideIcon,
    pressed?: boolean,
  ) => (
    <Button
      key={key}
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={t(key)}
      title={t(key)}
      aria-pressed={pressed}
      disabled={disabled || !state || (pressed === undefined && !state[key])}
      onClick={() => run(key)}
      className="aria-pressed:bg-muted aria-pressed:text-foreground"
    >
      <Icon />
    </Button>
  );

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-input focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
        invalid &&
          "border-destructive ring-3 ring-destructive/20 dark:ring-destructive/40",
        disabled && "opacity-50",
      )}
    >
      <div
        role="toolbar"
        aria-label={t("toolbar")}
        aria-controls={id}
        className="flex flex-wrap gap-0.5 border-b border-input bg-muted/40 p-1"
      >
        {TOOLS.map(({ key, icon }) => button(key, icon, !!state?.[key]))}
        <span aria-hidden="true" className="mx-1 w-px bg-border" />
        {button("undo", Undo2Icon)}
        {button("redo", Redo2Icon)}
      </div>
      <EditorContent
        editor={editor}
        // No typography plugin in this project: style the few tags the editor can produce.
        className="text-sm [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground [&_h2]:mt-3 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:mt-2 [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1 [&_ul]:list-disc [&_ul]:pl-5"
      />
    </div>
  );
}
