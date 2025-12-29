import { useEffect, useRef, useState } from "react";

export let activeTabLineRef;
export let activeTabRef;

const InPageNavigation = ({ routes, defaultHidden = [], defaultActiveIndex = 0, children }) => {

    const [inPageNavIndex, setInPageNavIndex] = useState(defaultActiveIndex);
    
    activeTabLineRef = useRef();
    activeTabRef = useRef();

    const changePageState = (btn, i) => {
        setInPageNavIndex(i);
    }

    return (
        <>
            <div className="tab-navigation">
                {
                    routes.map((route, i) => {
                        return (
                            <button 
                                ref={i === defaultActiveIndex ? activeTabRef : null}
                                key={i} 
                                className={`tab-btn ${inPageNavIndex === i ? "active" : ""}${defaultHidden.includes(route) ? " md:hidden" : ""}`}
                                onClick={(e) => { changePageState(e.target, i) }}
                            >
                                { route }
                            </button>
                        )
                    })
                }
            </div>

            { Array.isArray(children) ? children[inPageNavIndex] : children }
        </>
    )
}

export default InPageNavigation;
