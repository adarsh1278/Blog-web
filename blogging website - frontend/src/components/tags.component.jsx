import { useContext } from "react";
import { EditorContext } from "../pages/editor.pages";

const Tag = ({ tag, tagIndex }) => {

    let { blog, blog: { tags }, setBlog } = useContext(EditorContext);

    const handleTagDelete = () => {
        tags = tags.filter(t => t !== tag);
        setBlog({ ...blog, tags });
    }

    return (
        <div className="publish-tag">
            <span>{tag}</span>
            <button className="publish-tag-remove" onClick={handleTagDelete}>
                <i className="fi fi-rr-cross-small"></i>
            </button>
        </div>
    )
}

export default Tag;
