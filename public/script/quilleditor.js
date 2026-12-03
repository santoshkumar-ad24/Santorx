const editor = document.getElementById("editor");
const publish = document.getElementById("publish");
const output = document.getElementById("content");
const imageUrl = document.getElementById("imageUrl");


const toolbar_option = {
    container: [
        ['bold', 'italic', 'underline', 'strike'],        
        ['blockquote', 'code-block'],
        ['link', 'image'],
        [{ 'header': 1 }, { 'header': 2 }],               
        [{ 'list': 'ordered' }, { 'list': 'bullet' }],
        [{ 'script': 'sub' }, { 'script': 'super' }],      // superscript/subscript
        [{ 'indent': '-1' }, { 'indent': '+1' }],          // outdent/indent
        [{ 'direction': 'rtl' }],                         // text direction

        [{ 'size': ['small', false, 'large', 'huge'] }],  // custom dropdown
        [{ 'header': [1, 2, 3, 4, 5, 6, false] }],

        [{ 'color': [] }, { 'background': [] }],          // dropdown with defaults from theme
        [{ 'font': [] }],
        [{ 'align': [] }],

        ['clean']                                         // remove formatting button
    ],
    handlers: {
        image: imageHandler,
    }
};
const quill = new Quill(editor, {
    theme: 'snow',
    modules: {
        toolbar: toolbar_option,
    },

});


function imageHandler() {
    const input = document.createElement("input");
    input.setAttribute("type", "file");
    input.setAttribute("accept", "image/*");
    input.setAttribute("name", "image");

    const range = quill.getSelection(true);
    input.click();

    input.onchange = async () => {
        const file = input.files && input.files[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image file.");
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            alert("The image must be smaller than 10 MB.");
            return;
        }

        const formData = new FormData();
        formData.append("image", file);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 120000);

        try {
            const res = await fetch("/cloud/upload-image", {
                method: "POST",
                body: formData,
                signal: controller.signal,
                credentials: "same-origin"
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.message || `Image upload failed (${res.status})`);
            }
            if (!data.url) {
                throw new Error("The server did not return an image URL.");
            }

            if (imageUrl) imageUrl.value = data.url;

            quill.insertEmbed(range ? range.index : 0, "image", data.url);
            quill.setSelection((range ? range.index : 0) + 1);
        } catch (error) {
            const message = error.name === "AbortError"
                ? "Image upload timed out. Please try a smaller image."
                : error.message || "Could not upload the image. Please try again.";
            console.error("Quill image upload failed:", error);
            alert(message);
        } finally {
            clearTimeout(timeoutId);
        }
    };
}



publish.addEventListener('click', () => {
    const content = quill.root.innerHTML;

    const contentWithoutImages = content.replace(/<img[^>]*>/g, "");
    output.value = contentWithoutImages;

    if (!quill.root.querySelector('img')) {
        imageUrl.value = 'null';
    }
})