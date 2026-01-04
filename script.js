document.addEventListener('DOMContentLoaded', () => {
  const button = document.getElementById('sus-button');
  const text = document.getElementById('sus-text');

  const infoContainer = document.createElement('div');
  infoContainer.id = 'info-container';
  infoContainer.style.marginTop = '0.5rem';
  infoContainer.style.fontFamily = 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
  text.appendChild(infoContainer);
  let revealDelay = 120;
  function push(key, value, unit) {
    const row = document.createElement('div');
    row.className = 'info-row';
    row.textContent = `${key}: ${value ?? ''}${unit ? ' ' + unit : ''}`;
    infoContainer.appendChild(row);
    setTimeout(() => row.classList.add('visible'), revealDelay);
    revealDelay += 140;
  }

  button.addEventListener('click', async () => {
    button.classList.add('hidden');
    text.classList.remove('hidden');

    const videoEl = document.getElementById('bg-video');
    if (videoEl) {
      try {
        videoEl.classList.add('visible');
        document.body.style.background = '#000';
        videoEl.loop = true;
          videoEl._restartHandler && videoEl.removeEventListener('ended', videoEl._restartHandler);
          videoEl._restartHandler = () => {
            try {
              const dur = videoEl.duration;
              const t = videoEl.currentTime;
              if (isFinite(dur) && dur > 0 && t >= dur - 0.5) {
                videoEl.currentTime = 0;
                videoEl.play().catch(() => {});
              } else {
                videoEl.play().catch(() => {});
              }
            } catch (e) {}
          };
          videoEl.addEventListener('ended', videoEl._restartHandler);

        videoEl._pauseHandler && videoEl.removeEventListener('pause', videoEl._pauseHandler);
        videoEl._pauseHandler = () => { try { videoEl.play().catch(() => {}); } catch (e) {} };
        videoEl.addEventListener('pause', videoEl._pauseHandler);

        if (typeof document !== 'undefined') {
          document._videoVisibilityHandler && document.removeEventListener('visibilitychange', document._videoVisibilityHandler);
          document._videoVisibilityHandler = () => { if (!document.hidden) try { videoEl.play().catch(() => {}); } catch (e) {} };
          document.addEventListener('visibilitychange', document._videoVisibilityHandler);
        }

        if (videoEl._keepAliveInterval) clearInterval(videoEl._keepAliveInterval);
        videoEl._keepAliveInterval = setInterval(() => {
          try {
            const dur = videoEl.duration;
            const t = videoEl.currentTime;
            if (isFinite(dur) && dur > 0 && t >= dur - 0.5) return;
            if (videoEl.paused) videoEl.play().catch(() => {});
          } catch (e) {}
        }, 2000);

        try {
          videoEl.muted = false;
          await videoEl.play();
        } catch (playErr) {
          console.warn('Unmuted playback failed, falling back to muted playback.', playErr);
          try { videoEl.muted = true; await videoEl.play(); } catch (mutedErr) { console.warn('Muted fallback also failed', mutedErr); }
        }
      } catch (e) {}
    }
    
    infoContainer.textContent = 'Loading data...';

    (async () => {
      try {
        const r1 = await fetch('https://wtfismyip.com/json');
        const my_ip = await r1.json().catch(() => ({}));

        const ipCandidates = [
          my_ip.YourFuckingIPAddress,
          my_ip.ip,
          my_ip.IPAddress,
          my_ip.ip_address,
          my_ip.query
        ];
        const ip = ipCandidates.find(v => typeof v === 'string' && v.length) || '';

        const r2 = await fetch(`https://uncors.vercel.app/?url=http://ip-api.com/json/${encodeURIComponent(ip)}`);
        const ip_data = await r2.json().catch(() => ({}));

        infoContainer.textContent = '';

        push('IP Address', ip_data.query || ip || 'unknown');
        push('Hostname', my_ip.YourFuckingHostname || ip_data.reverse || 'unknown');
        push('Country', `${ip_data.country || 'unknown'}${ip_data.countryCode ? ' (' + ip_data.countryCode + ')' : ''}`);
        push('Region', `${ip_data.regionName || 'unknown'}${ip_data.region ? ' (' + ip_data.region + ')' : ''}`);
        push('City', ip_data.city || 'unknown');
        push('Latitude', ip_data.lat ?? 'unknown');
        push('Longitude', ip_data.lon ?? 'unknown');
        push('ISP', my_ip.YourFuckingISP || ip_data.isp || 'unknown');
        push('Autonomous System', ip_data.as || 'unknown');

        push('User Agent', navigator.userAgent);
        push('Connection Method', 'GET');
        push('Request URL', '/');
        push('Request Path', '/');
        push('Request Protocol', 'HTTP/1.1');
        push('Secure Connection', window.isSecureContext ? 'Yes' : 'No');
        push('Proxy IPs', ip_data.proxy ? JSON.stringify(ip_data.proxy) : '[]');

        push('Window Properies', Object.keys(window).length);
        push('Window Width', window.innerWidth, 'px');
        push('Window Height', window.innerHeight, 'px');
        push('Window Ratio', `${(window.innerWidth / window.innerHeight).toFixed(2)}/1`);

        push('Screen Width', window.screen.availWidth, 'px');
        push('Screen Height', window.screen.availHeight, 'px');
        push('Screen Ratio', `${(window.screen.availWidth / window.screen.availHeight).toFixed(2)}/1`);
        push('Screen Pixel Ratio', window.devicePixelRatio || 'unknown', '/1');
        push('Screen DPI', window.devicePixelRatio || 'unknown');
        push('Screen Color Depth', window.screen.colorDepth || 'unknown');
        push('Screen Orientation', (window.screen.orientation && window.screen.orientation.type) ? `${window.screen.orientation.type} (${window.screen.orientation.angle}°)` : 'unknown');
        push('Screen Rotation', (window.screen.orientation && window.screen.orientation.angle) ? window.screen.orientation.angle : 'unknown');

        push('OS', `${navigator.platform}` || 'unknown');
        push('Available Browser Memory', typeof window.performance !== 'undefined' && typeof window.performance.memory !== 'undefined' ? Math.round(window.performance.memory.jsHeapSizeLimit / 1024 / 1024) + ' MB' : 'unknown');
        push('CPU Threads', navigator.hardwareConcurrency || 'unknown');

        try {
          const canvas = document.createElement('canvas');
          const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
          if (gl) {
            let vendor = 'unknown';
            let renderer = 'unknown';
            try { vendor = gl.getParameter(gl.VENDOR) || vendor; } catch (e) {}
            try { renderer = gl.getParameter(gl.RENDERER) || renderer; } catch (e) {}
            const debugInfo = gl.getExtension && gl.getExtension('WEBGL_debug_renderer_info');
            if (debugInfo) {
              try { vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || vendor; } catch (e) {}
              try { renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || renderer; } catch (e) {}
            }
            push('Vendor', vendor);
            push('GPU Info', renderer);
          } else {
            push('Vendor', 'unknown');
            push('GPU Info', 'unknown');
          }
        } catch (e) {
          push('Vendor', 'unknown');
          push('GPU Info', 'unknown');
        }

        push('Device Memory', navigator.deviceMemory || 'unknown');
        push('System Languages', (navigator.languages && navigator.languages.join) ? navigator.languages.join(', ') : 'unknown');
        push('Language', navigator.language || 'unknown');

        const now = new Date();
        push('Current Time', now.toLocaleString());
        if (ip_data && ip_data.timezone) push('Timezone', ip_data.timezone);
        const tzOffsetHours = -now.getTimezoneOffset() / 60;
        push('Timezone Offset', tzOffsetHours + ' hours');

        push('Hacked', 'Most Likely');

      } catch (err) {
        infoContainer.textContent = 'Failed to fetch data.';
        console.error(err);
      }
    })();
  });

});
