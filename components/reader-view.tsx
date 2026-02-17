"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReaderArticle } from "@/lib/reader";

type ReaderViewProps = {
  articles: ReaderArticle[];
  initialId?: number;
};

type ArticleCardProps = {
  article: ReaderArticle;
  index: number;
  setRef: (index: number, node: HTMLElement | null) => void;
};

function ArticleCard({ article, index, setRef }: ArticleCardProps) {
  const [imageSrc, setImageSrc] = useState(article.screenshot || "/img/placeholder.svg");

  useEffect(() => {
    setImageSrc(article.screenshot || "/img/placeholder.svg");
  }, [article.screenshot]);

  const authorTopic = [article.author, article.topic].filter(Boolean).join(" · ") || "未署名";

  return (
    <article
      className="snap-item"
      id={`article-${article.id}`}
      data-color-start={article.gradientStart}
      data-color-end={article.gradientEnd}
      data-id={article.id}
      data-index={index}
      onClick={() => window.open(article.url, "_blank", "noopener,noreferrer")}
      ref={(node) => setRef(index, node)}
    >
      <div className="article-card">
        <img
          src={imageSrc}
          alt={article.title}
          className="article-image"
          width={579}
          height={714}
          onError={() => setImageSrc("/img/placeholder.svg")}
        />

        <div className="article-info">
          <h2>{article.title}</h2>
          <p>{article.lead}</p>
          <p>{authorTopic}</p>
        </div>

        <div className="article-info-mobile">
          <h2>{article.title}</h2>
          <p>{article.lead}</p>
          <p>{authorTopic}</p>
        </div>
      </div>
    </article>
  );
}

export function ReaderView({ articles, initialId }: ReaderViewProps) {
  const initialIndex = useMemo(() => {
    if (!articles.length) return -1;
    if (typeof initialId !== "number") return 0;

    const index = articles.findIndex((item) => item.id === initialId);
    return index >= 0 ? index : 0;
  }, [articles, initialId]);

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [bgLayer, setBgLayer] = useState<1 | 2>(1);
  const [bgColors, setBgColors] = useState(() => {
    const first = articles[initialIndex >= 0 ? initialIndex : 0];
    return {
      layer1: {
        start: first?.gradientStart || "#000000",
        end: first?.gradientEnd || "#000000"
      },
      layer2: {
        start: first?.gradientStart || "#000000",
        end: first?.gradientEnd || "#000000"
      }
    };
  });

  const activeIndexRef = useRef(activeIndex);
  const isProgrammaticScrollRef = useRef(false);
  const releaseProgrammaticScrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    setActiveIndex(initialIndex);
  }, [initialIndex]);

  useEffect(() => {
    const first = articles[initialIndex >= 0 ? initialIndex : 0];
    setBgLayer(1);
    setBgColors({
      layer1: {
        start: first?.gradientStart || "#000000",
        end: first?.gradientEnd || "#000000"
      },
      layer2: {
        start: first?.gradientStart || "#000000",
        end: first?.gradientEnd || "#000000"
      }
    });
  }, [articles, initialIndex]);

  const applyBackground = useCallback((index: number) => {
    const article = articles[index];
    if (!article) return;

    const nextLayer = bgLayer === 1 ? 2 : 1;

    if (nextLayer === 1) {
      setBgColors((prev) => ({
        ...prev,
        layer1: {
          start: article.gradientStart,
          end: article.gradientEnd
        }
      }));
    } else {
      setBgColors((prev) => ({
        ...prev,
        layer2: {
          start: article.gradientStart,
          end: article.gradientEnd
        }
      }));
    }

    requestAnimationFrame(() => {
      setBgLayer(nextLayer);
    });
  }, [articles, bgLayer]);

  useEffect(() => {
    if (activeIndex < 0 || !articles[activeIndex]) return;

    applyBackground(activeIndex);

    const current = articles[activeIndex];
    document.title = `${current.title} - 阿饭的宝藏`;

    const nextPath = `/p/${current.id}`;
    if (window.location.pathname !== nextPath) {
      window.history.replaceState({ id: current.id }, "", nextPath);
    }
  }, [activeIndex, articles, applyBackground]);

  useEffect(() => {
    if (initialIndex < 0) return;

    requestAnimationFrame(() => {
      const target = cardRefs.current[initialIndex];
      if (target) {
        target.scrollIntoView({ block: "start" });
      }
    });
  }, [initialIndex, articles.length]);

  useEffect(() => {
    if (!articles.length) return;

    const ratioObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const target = entry.target as HTMLElement;
          const ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
          target.style.setProperty("--intersectionRatio", ratio.toString());
        });
      },
      {
        threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]
      }
    );

    const activeObserver = new IntersectionObserver(
      (entries) => {
        if (isProgrammaticScrollRef.current) return;

        let maxRatio = 0;
        let nextIndex = -1;

        entries.forEach((entry) => {
          if (!entry.isIntersecting || entry.intersectionRatio <= maxRatio) return;

          const indexText = (entry.target as HTMLElement).dataset.index;
          const index = indexText ? Number(indexText) : NaN;
          if (Number.isNaN(index)) return;

          maxRatio = entry.intersectionRatio;
          nextIndex = index;
        });

        if (nextIndex === -1 || maxRatio < 0.5 || nextIndex === activeIndexRef.current) return;

        if (activateTimerRef.current) {
          clearTimeout(activateTimerRef.current);
        }

        activateTimerRef.current = setTimeout(() => {
          requestAnimationFrame(() => {
            setActiveIndex(nextIndex);
          });
        }, 50);
      },
      {
        threshold: [0.5, 0.75, 0.95]
      }
    );

    cardRefs.current.forEach((node) => {
      if (!node) return;
      ratioObserver.observe(node);
      activeObserver.observe(node);
    });

    return () => {
      ratioObserver.disconnect();
      activeObserver.disconnect();
      if (activateTimerRef.current) {
        clearTimeout(activateTimerRef.current);
      }
    };
  }, [articles]);

  useEffect(() => {
    if (!aboutOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [aboutOpen]);

  const colorForItem = (index: number) => {
    if (index === activeIndex) return "white";

    const distance = Math.abs(index - activeIndex);
    if (distance <= 3) return "hsla(0, 0%, 100%, .4)";
    if (distance <= 5) return "hsla(0, 0%, 100%, .3)";
    if (distance <= 8) return "hsla(0, 0%, 100%, .2)";
    if (distance <= 11) return "hsla(0, 0%, 100%, .1)";
    if (distance <= 13) return "hsla(0, 0%, 100%, .05)";
    return "transparent";
  };

  const handleSidebarClick = (index: number) => {
    if (index < 0 || index >= articles.length) return;

    isProgrammaticScrollRef.current = true;

    if (releaseProgrammaticScrollTimerRef.current) {
      clearTimeout(releaseProgrammaticScrollTimerRef.current);
    }

    setActiveIndex(index);

    const target = cardRefs.current[index];
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    releaseProgrammaticScrollTimerRef.current = setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 700);
  };

  const setCardRef = (index: number, node: HTMLElement | null) => {
    cardRefs.current[index] = node;
  };

  if (!articles.length) {
    return <main className="reader-empty">暂无文章，请先配置 Notion 数据库内容。</main>;
  }

  return (
    <>
      <div
        id="bg-layer-1"
        className={`fixed-bg ${bgLayer === 1 ? "active" : ""}`}
        style={{ background: `linear-gradient(135deg, ${bgColors.layer1.start} 0%, ${bgColors.layer1.end} 100%)` }}
      />

      <div
        id="bg-layer-2"
        className={`fixed-bg ${bgLayer === 2 ? "active" : ""}`}
        style={{ background: `linear-gradient(135deg, ${bgColors.layer2.start} 0%, ${bgColors.layer2.end} 100%)` }}
      />

      <Link href="/" aria-label="阿饭的宝藏">
        <img alt="阿饭的宝藏" className="logo" src="/img/fav.png" width={84} height={84} />
      </Link>

      <Link
        href="https://xiaobot.net/p/afanfan"
        target="_blank"
        rel="noopener noreferrer"
      >
        <img alt="by fonter" className="logo-by" src="/img/logo-by.svg" width={100} height={24} />
      </Link>

      <aside className="sidebar">
        <nav className="sidebar-nav">
          <ul id="article-list">
            {articles.map((article, index) => (
              <li key={article.id} data-index={index} className={`nav-item ${index === activeIndex ? "active" : ""}`}>
                <Link
                  href={`/p/${article.id}`}
                  data-id={article.id}
                  className="nav-link"
                  style={{ color: colorForItem(index) }}
                  onClick={(event) => {
                    event.preventDefault();
                    handleSidebarClick(index);
                  }}
                >
                  {article.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <main className="scroll-container">
        {articles.map((article, index) => (
          <ArticleCard key={article.id} article={article} index={index} setRef={setCardRef} />
        ))}
      </main>

      <button
        id="about-trigger"
        className={`about-trigger ${aboutOpen ? "active" : ""}`}
        aria-label="关于"
        title="关于"
        onClick={() => setAboutOpen((current) => !current)}
      >
        <svg className="icon-help" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>

        <svg className="icon-close" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      <div className={`about-overlay ${aboutOpen ? "active" : ""}`}>
        <Link href="/" className="about-logo">
          <img alt="阿饭的宝藏" src="/img/fav.png" width={96} height={96} />
        </Link>

        <div className="about-content">
          <div className="about-text">
            <p>素未谋面的朋友，你好呀。</p>
            <p>很高兴能与你分享我的数字花园《阿饭的宝藏》。</p>
            <p>
              我是一个10年的写作者，打理着两个自己的公众号，有10万左右的读者。靠写作在30岁的时候开始了自由的生活。完全为自己活已经3年时间了，每天都是期待且充实着。
            </p>
            <p>我还有个同名的付费专栏，是一份丰富且有品质的精神食粮。</p>
            <p>1，用12年写作锻炼的信息搜寻能力和品味为你筛选有价值的内容。</p>
            <p>2，每周从300+中外文章、30多个Newsletter、2本精选书籍、十几个专业垂直网站和深度知识视频中，挑选最契合你需求的内容。</p>
            <p>4，减少噪音，锁定领域，让你能专注于深度思考和真正吸收知识。</p>
            <p>5，数字花园的呈现方式，定期推出主题策展，让内容鲜活且体系化。</p>
            <p>已稳定更新400多期了，永久买断制，期待你的订阅：</p>
            <p>
              <a href="https://xiaobot.net/creator/afanfan" target="_blank" rel="noopener noreferrer">
                https://xiaobot.net/p/afanfan
              </a>
            </p>
            <p>欢迎来看看我的世界，希望这种力量也能带给你。期待与你相识、相交，一起走得更远。</p>
            <p className="about-credit">
              Inspired by{" "}
              <a href="https://readsomethingwonderful.com/" target="_blank" rel="noopener noreferrer">
                Matter
              </a>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
