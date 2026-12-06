/* 대연 모션 샘플 공통 스크립트
   - [data-split="ch|word"] : 글자/단어 쪼개기 (원문은 aria-label)
   - .demo : 화면에 보이면 한 번 재생, "다시 재생" 버튼으로 재시작
   - window.DemoPlayers[name](demo) : 데모별 JS 재생 함수 (data-demo 값으로 연결) */
(function () {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.DY_REDUCE = reduce;
    window.DemoPlayers = window.DemoPlayers || {};

    document.querySelectorAll("[data-split]").forEach(function (el) {
        var text = el.textContent;
        var byWord = el.dataset.split === "word";
        var parts = byWord ? text.split(/(\s+)/) : Array.from(text);
        var offset = parseInt(el.dataset.offset || "0", 10);
        el.setAttribute("aria-label", text);
        el.textContent = "";
        var i = 0;
        parts.forEach(function (part) {
            if (part === "") {
                return;
            }
            var span = document.createElement("span");
            span.className = byWord ? "w" : "ch";
            span.setAttribute("aria-hidden", "true");
            span.textContent = part;
            span.style.setProperty("--i", i + offset);
            i++;
            el.appendChild(span);
        });
    });

    // 리빌 대상에 순번 부여
    document.querySelectorAll("[data-stagger]").forEach(function (group) {
        Array.from(group.children).forEach(function (child, i) {
            child.style.setProperty("--i", i);
        });
    });

    function restartCss(demo) {
        demo.classList.remove("is-play");
        void demo.offsetWidth;
        demo.classList.add("is-play");
    }

    function play(demo) {
        var fn = window.DemoPlayers[demo.dataset.demo];
        restartCss(demo);
        if (fn) {
            fn(demo, reduce);
        }
    }

    window.DY_PLAY = play;

    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                play(entry.target);
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0, rootMargin: "0px 0px -25% 0px" });

    window.addEventListener("DOMContentLoaded", function () {
        document.querySelectorAll(".demo").forEach(function (demo) {
            io.observe(demo);
            var btn = demo.querySelector(".replay");
            if (btn) {
                btn.addEventListener("click", function () {
                    play(demo);
                });
            }
        });

        var here = location.pathname.split("/").pop() || "index.html";
        document.querySelectorAll(".topbar nav a").forEach(function (a) {
            if (a.getAttribute("href") === here) {
                a.setAttribute("aria-current", "page");
            }
        });
    });
})();
