"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { tmdb } from "./movies";
import { useLanguage } from "./Language";

type Player = {
  setSize(width:number,height:number):void; mute():void; unMute():void; playVideo():void; pauseVideo():void; destroy():void;
};
type PlayerEvent = {target:Player; data:number};
type YouTube = {Player:new (node: HTMLElement, options:object) => Player};
type Host = Window & {YT?:YouTube; onYouTubeIframeAPIReady?:()=>void};
let api: Promise<YouTube> | undefined;

function loadPlayer() {
  const host = window as Host;
  if (host.YT?.Player) return Promise.resolve(host.YT);
  if (!api) api = new Promise<YouTube>((resolve,reject) => {
    const script = document.createElement("script");
    const previous = host.onYouTubeIframeAPIReady;
    host.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (host.YT) resolve(host.YT);
    };
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => { api = undefined; reject(new Error("Player unavailable")); };
    document.head.appendChild(script);
  });
  return api;
}

type Logo = {iso_639_1:string; file_path:string};
type Clip = {site:string; type:string; key:string; official:boolean};

export function FilmLogo({path,title}:{path:string; title:string}) {
  const [logo,setLogo] = useState("");
  const {lang} = useLanguage();
  useEffect(() => {
    const controller = new AbortController();
    tmdb(path+"/images",controller.signal,{include_image_language:lang+",en,null"})
      .then(data => {
        const logos:Logo[] = data.logos || [];
        const chosen = logos.find(l => l.iso_639_1 === lang) || logos.find(l => l.iso_639_1 === "en") || logos[0];
        if (!chosen) return;
        const image = new Image();
        image.onload = () => { if (!controller.signal.aborted) setLogo(image.src); };
        image.src = "https://image.tmdb.org/t/p/w500"+chosen.file_path;
      }).catch(() => {});
    return () => controller.abort();
  },[path,lang]);
  return logo ? <span className="film-logo" style={{backgroundImage:"url("+logo+")"}}><span className="sr-only">{title}</span></span> : <>{title}</>;
}

export function Preview({path,blocked,advance}:{path:string; blocked:boolean; advance:()=>void}) {
  const {t} = useLanguage();
  const container = useRef<HTMLDivElement>(null);
  const player = useRef<Player | null>(null);
  const [visible,setVisible] = useState(false);
  const [paused,setPaused] = useState(false);
  const [muted,setMuted] = useState(true);
  const [playing,setPlaying] = useState(false);
  const [enabled,setEnabled] = useState(false);
  const running = visible && !blocked && !paused && enabled;

  useEffect(() => {
    const node = container.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(!reduced);
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden && !document.querySelector("dialog[open]"));
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.35;
      sync();
    }, {threshold:[0,0.35]});
    observer.observe(node);
    const dialogs = new MutationObserver(sync);
    dialogs.observe(document.body,{subtree:true,attributes:true,attributeFilter:["open"],childList:true});
    document.addEventListener("visibilitychange",sync);
    return () => {
      observer.disconnect();
      dialogs.disconnect();
      document.removeEventListener("visibilitychange",sync);
    };
  },[]);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const {signal} = controller;
    let instance:Player | undefined;
    const node = container.current!;
    function size() {
      const overscan = node.clientWidth <= 760 ? 1.12 : 1;
      const width = Math.ceil(Math.max(node.clientWidth,node.clientHeight * 16/9) * overscan);
      return {width, height:Math.ceil(width * 9/16)};
    }
    const resize = new ResizeObserver(() => {
      const {width,height} = size();
      player.current?.setSize(width,height);
    });
    resize.observe(node);
    async function prepare() {
      const data = await tmdb(path+"/videos",signal);
      const clips = data.results.filter((v:Clip) => v.site === "YouTube" && v.type === "Trailer");
      const clip = clips.find((v:Clip) => v.official) || clips[0];
      if (!clip || signal.aborted) return;
      const yt = await loadPlayer();
      if (signal.aborted || !container.current) return;
      const mount = document.createElement("div");
      container.current.replaceChildren(mount);
      instance = new yt.Player(mount,{
        ...size(), videoId:clip.key,
        playerVars:{controls:0,playsinline:1,rel:0,disablekb:1,start:5,origin:location.origin},
        events:{
          onReady:({target}:PlayerEvent) => {
            if (signal.aborted) return;
            const {width,height} = size();
            target.setSize(width,height);
            target.mute();
            player.current = target;
            if (container.current?.dataset.active === "true") target.playVideo();
          },
          onStateChange:({data,target}:PlayerEvent) => {
            if (signal.aborted) return;
            if (data === 1 && container.current?.dataset.active !== "true") target.pauseVideo();
            if (data === 1 || data === 0) setPlaying(data === 1);
          },
          onError:() => { if (!signal.aborted) setPlaying(false); }
        }
      });
    }
    prepare().catch(() => {});
    return () => { resize.disconnect(); controller.abort(); player.current = null; instance?.destroy(); };
  },[path,enabled]);

  useEffect(() => {
    if (running) player.current?.playVideo();
    else player.current?.pauseVideo();
  },[running]);

  return <>
    <div className={"preview-film"+(playing ? " showing" : "")} aria-hidden="true" ref={container} data-active={running}/>
    <div className="preview-controls">
      {playing && <button aria-label={t(muted ? "Unmute" : "Mute")} onClick={() => {
        if (muted) player.current?.unMute(); else player.current?.mute();
        setMuted(!muted);
      }}>{muted ? <VolumeX size={18}/> : <Volume2 size={18}/>}</button>}
      <button aria-label={t(running ? "Pause preview" : "Play preview")} onClick={() => {
        setEnabled(true); setPaused(running);
      }}>{running ? <Pause size={17}/> : <Play size={17}/>}</button>
    </div>
    <span className="preview-line" style={{animationPlayState:running ? "running" : "paused"}} onAnimationEnd={advance}/>
  </>;
}
