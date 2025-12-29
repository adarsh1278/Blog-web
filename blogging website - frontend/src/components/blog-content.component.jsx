const Img = ({ url, caption }) => {
    return (
        <div>
            <img src={url} alt={caption || "Blog image"} className="blog-image" />
            {caption && caption.length > 0 && (
                <p className="blog-image-caption">{caption}</p>
            )}
        </div>
    );
};

const Quote = ({ quote, caption }) => {
    return (
        <div className="blog-quote">
            <p className="blog-quote-text">"{quote}"</p>
            {caption && caption.length > 0 && (
                <p className="blog-quote-caption">— {caption}</p>
            )}
        </div>
    );
};

const List = ({ style, items }) => {
    return (
        <ol className={`blog-list ${style === "ordered" ? "blog-list-ordered" : "blog-list-unordered"}`}>
            {items.map((item, i) => (
                <li key={i} className="blog-list-item" dangerouslySetInnerHTML={{ __html: item }} />
            ))}
        </ol>
    );
};

const BlogContent = ({ block }) => {
    const { type, data } = block;

    if (type === "paragraph") {
        return <p className="blog-paragraph" dangerouslySetInnerHTML={{ __html: data.text }} />;
    }

    if (type === "header") {
        if (data.level === 2) {
            return <h2 className="blog-heading-2" dangerouslySetInnerHTML={{ __html: data.text }} />;
        }
        if (data.level === 3) {
            return <h3 className="blog-heading-3" dangerouslySetInnerHTML={{ __html: data.text }} />;
        }
        return <h4 className="blog-heading-4" dangerouslySetInnerHTML={{ __html: data.text }} />;
    }

    if (type === "image") {
        return <Img url={data.file?.url} caption={data.caption} />;
    }

    if (type === "quote") {
        return <Quote quote={data.text} caption={data.caption} />;
    }

    if (type === "list") {
        return <List style={data.style} items={data.items} />;
    }

    if (type === "code") {
        return (
            <pre className="blog-code">
                <code>{data.code}</code>
            </pre>
        );
    }

    if (type === "delimiter") {
        return <hr className="blog-delimiter" />;
    }

    return null;
};

export default BlogContent;
