// YouTube songs play in YouTube's own embedded player. Nothing is downloaded, and the
// page can't hear the video, so scoring uses a chart if there is one, or free singing if not.
const TUBE_ERR = { 2:"That video link isn't valid.", 5:"YouTube couldn't play this video here.", 100:"This video is private or has been removed.",
  101:"This video's owner doesn't allow it to play on other sites. Try another version of the song.", 150:"This video's owner doesn't allow it to play on other sites. Try another version of the song.",
  153:"YouTube needs Belter to be opened from a web address, not as a file. See the README." };
function videoId(s) {
  s = s.trim(); if (/^[\w-]{11}$/.test(s)) return s;
  try { const u = new URL(/^https?:/.test(s)?s:"https://"+s), h = u.hostname.replace(/^(www|m|music)\./,"");
    const id = h==="youtu.be" ? u.pathname.slice(1) : h==="youtube.com"||h==="youtube-nocookie.com" ? u.searchParams.get("v") || /^\/(?:shorts|embed|live)\/([^/]+)/.exec(u.pathname)?.[1] : "";
    return /^[\w-]{11}$/.test(id||"") ? id : null; } catch { return null; }
}
let tubeApi;
const loadTube = () => tubeApi ||= new Promise((ok,no) => {
  if (window.YT?.Player) return ok();
  window.onYouTubeIframeAPIReady = ok; const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api";
  s.onerror = () => { tubeApi = null; s.remove(); no(new Error("YouTube didn't load. Check your connection.")); }; document.head.append(s);
});
// Same shape as playSong(): now(), stop(), plus pause and resume.
function playTube(song, box, { onEnd, onError }) {
  let player, ready = false, dead = false, playing = false, raw = -1, est = 0, stamp = performance.now(), want = true;
  const slot = document.createElement("div"); box.replaceChildren(slot);
  loadTube().then(() => { if (dead) return;
    player = new YT.Player(slot, { width:"100%", height:"100%", videoId:song.yt, playerVars:{ playsinline:1, rel:0, autoplay:1, origin:location.origin }, events:{
      onReady(){ if (dead) return; ready = true; if (want) player.playVideo(); },
      onStateChange(e){ if (dead) return; playing = e.data===1; if (e.data===0) onEnd(); },
      onError(e){ if (!dead) onError(TUBE_ERR[e.data]||"YouTube couldn't play this video."); } } });
  }).catch(e => { if (!dead) onError(e.message); });
  return {
    // The player reports its time in coarse steps, so run our own clock and steer it to match.
    now() { const n = performance.now(), dt = (n-stamp)/1000; stamp = n; if (!ready) return song.offset||0;
      if (playing) est += dt; const r = player.getCurrentTime?.()||0;
      if (r!==raw) { raw = r; const err = r-est; est += Math.abs(err)>.35 ? err : err*.15; }
      return est + (song.offset||0); },
    duration: () => ready ? player.getDuration?.()||0 : 0,
    title: () => ready ? player.getVideoData?.()?.title||"" : "",
    pause() { want = false; if (ready) player.pauseVideo(); }, resume() { want = true; stamp = performance.now(); if (ready) player.playVideo(); },
    stop() { dead = true; try { player?.destroy(); } catch {} box.replaceChildren(); } };
}
