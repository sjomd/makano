import { useEffect, useId, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import { Bold, Italic, Link as LinkIcon, Image as ImageIcon, Underline as UnderlineIcon } from "lucide-react";
import { uploadArticleImage } from "./articleImagesApi";
import "./article-editor.css";

const baseButton =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50";
const activeButton = "border-primary/40 bg-primary/10 text-primary";
const idleButton =
  "border-border bg-base text-muted hover:border-primary/40 hover:text-main";

export default function ArticleEditor({ value, onChange, disabled = false }) {
  const imageInputId = useId();
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const editor = useEditor({
    immediatelyRender: false,
    editable: !disabled,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Image.configure({ allowBase64: false, inline: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({
        placeholder: "محتوای مقاله را اینجا بنویسید...",
      }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        dir: "rtl",
        class:
          "article-editor-content min-h-[320px] px-4 py-4 text-sm leading-8 text-main outline-none",
      },
    },
    onUpdate: ({ editor: currentEditor }) => onChange(currentEditor.getHTML()),
  });

  useEffect(() => {
    if (editor && editor?.getHTML() !== (value || "")) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value]);

  useEffect(() => {
    editor?.setEditable(!disabled);
  }, [disabled, editor]);

  function handleImageButtonClick() {
    document.getElementById(imageInputId)?.click();
  }

  async function handleImageChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !editor) return;

    setIsUploadingImage(true);
    setUploadError("");
    try {
      const url = await uploadArticleImage(file, "inline");
      editor
        .chain()
        .focus()
        .setImage({ src: url, alt: file.name.replace(/\.[^.]+$/, "") })
        .run();
    } catch (error) {
      console.error("Article image upload failed:", error);
      setUploadError(error?.message || "آپلود تصویر انجام نشد.");
    } finally {
      setIsUploadingImage(false);
    }
  }

  function addLink() {
    if (!editor) return;
    const previous = editor.getAttributes("link").href || "";
    const url = window.prompt("آدرس لینک را وارد کنید:", previous);
    if (url === null) return;
    if (!url.trim()) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  }

  if (!editor)
    return <div className="min-h-[360px] animate-pulse rounded-2xl bg-base" />;

  const tool = (label, icon, action, active = false, extraClass = "") => (
    <button
      key={label}
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled || isUploadingImage}
      onClick={action}
      className={`${baseButton} ${active ? activeButton : idleButton} ${extraClass}`}
    >
      {icon}
    </button>
  );

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-border bg-card ${disabled ? "opacity-70" : ""}`}
      dir="rtl"
    >
      <div className="flex flex-wrap items-center gap-1.5 border-b border-border bg-base/70 p-2">
        {tool(
          "متن معمولی",
          <span className="text-xs font-bold">متن</span>,
          () => editor.chain().focus().setParagraph().run(),
          editor.isActive("paragraph"),
        )}
        {tool(
          "تیتر ۲",
          <span className="text-xs font-bold">H2</span>,
          () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
          editor.isActive("heading", { level: 2 }),
        )}
        {tool(
          "تیتر ۳",
          <span className="text-xs font-bold">H3</span>,
          () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
          editor.isActive("heading", { level: 3 }),
        )}
        <span className="mx-1 h-6 w-px bg-border" />
        {tool(
          "Bold",
          <Bold size={16} />,
          () => editor.chain().focus().toggleBold().run(),
          editor.isActive("bold"),
        )}
        {tool(
          "Italic",
          <Italic size={16} />,
          () => editor.chain().focus().toggleItalic().run(),
          editor.isActive("italic"),
        )}
        {tool(
          "Underline",
          <UnderlineIcon size={16} />,
          () => editor.chain().focus().toggleUnderline().run(),
          editor.isActive("underline"),
        )}
        {tool(
          "لیست نقطه‌ای",
          <span className="text-xs">• لیست</span>,
          () => editor.chain().focus().toggleBulletList().run(),
          editor.isActive("bulletList"),
        )}
        {tool(
          "لیست شماره‌ای",
          <span className="text-xs">۱. لیست</span>,
          () => editor.chain().focus().toggleOrderedList().run(),
          editor.isActive("orderedList"),
        )}
        {tool(
          "نقل‌قول",
          <span className="text-xs">❞</span>,
          () => editor.chain().focus().toggleBlockquote().run(),
          editor.isActive("blockquote"),
        )}
        {tool(
          "افزودن لینک",
          <LinkIcon size={16} />,
          addLink,
          editor.isActive("link"),
        )}
        {tool("افزودن تصویر", <ImageIcon size={16} />, handleImageButtonClick)}
        <input
          id={imageInputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleImageChange}
          disabled={disabled || isUploadingImage}
        />
        <span className="mx-1 h-6 w-px bg-border" />
        {tool(
          "راست‌چین",
          <span className="text-xs">راست</span>,
          () => editor.chain().focus().setTextAlign("right").run(),
          editor.isActive({ textAlign: "right" }),
        )}
        {tool(
          "وسط‌چین",
          <span className="text-xs">وسط</span>,
          () => editor.chain().focus().setTextAlign("center").run(),
          editor.isActive({ textAlign: "center" }),
        )}
        {tool(
          "چپ‌چین",
          <span className="text-xs">چپ</span>,
          () => editor.chain().focus().setTextAlign("left").run(),
          editor.isActive({ textAlign: "left" }),
        )}
        {tool("جداکننده", <span className="text-xs">خط</span>, () =>
          editor.chain().focus().setHorizontalRule().run(),
        )}
      </div>
      <EditorContent editor={editor} />
      {(isUploadingImage || uploadError) && (
        <div className="border-t border-border px-4 py-2 text-[11px]">
          {isUploadingImage ? (
            <span className="text-primary">
              در حال فشرده‌سازی و آپلود تصویر...
            </span>
          ) : (
            <span className="text-rose-400">{uploadError}</span>
          )}
        </div>
      )}
      <div className="border-t border-border px-4 py-2 text-[10px] text-muted">
        تصاویر به WebP تبدیل و پیش از آپلود فشرده می‌شوند.
      </div>
    </div>
  );
}
