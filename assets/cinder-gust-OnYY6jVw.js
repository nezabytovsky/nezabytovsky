import{F as e,W as t,a as n,et as r,o as i}from"./three.module-D3pqtAfj.js";function a({core:a=38e3,coal:o=4200,ember:s=540,grain:c=1}={}){let l=a+o+s,u=new Float32Array(l*3),d=new Float32Array(l*3);for(let e=0;e<l;e++){let t=e*3;u[t]=Math.random(),u[t+1]=Math.random(),u[t+2]=Math.random(),d[t]=e<a?0:e<a+o?1:2,d[t+1]=Math.random(),d[t+2]=Math.random()}let f=new i;f.setAttribute(`position`,new n(u,3)),f.setAttribute(`aSeed`,new n(d,3));let p={uTime:{value:0},uFlameTime:{value:.8},uSpeed:{value:.4},uPointScale:{value:600*c},uMouse:{value:new r(0,0,-999)},uMouseStrength:{value:0},uMouseVel:{value:new r},uBurstOrigin:{value:new r},uBurstStart:{value:-100},uBurstStrength:{value:0}},m=new t({uniforms:p,transparent:!0,depthWrite:!1,blending:2,vertexShader:`
      attribute vec3 aSeed;
      uniform float uTime, uFlameTime, uPointScale, uMouseStrength;
      uniform float uBurstStart, uBurstStrength;
      uniform vec3 uMouse, uMouseVel, uBurstOrigin;
      varying vec3 vColor;
      varying float vAlpha, vStreak;
      varying vec2 vDirection;
      const float TAU = 6.2831853;
      const float PERIOD = 6.4;

      float gust(float t) {
        float phase = fract(t / PERIOD);
        return smoothstep(0.11, 0.35, phase) * (1.0 - smoothstep(0.40, 0.86, phase));
      }

      void main() {
        float t = uFlameTime;
        float seed = aSeed.y;
        float strand = floor(aSeed.z * 5.0);
        float angle = strand * 2.4;
        float age = fract(position.y + t * (0.24 + 0.08 * seed));
        float size;
        vec3 pos;
        vec3 velocity = vec3(0.0, 1.0, 0.0);
        vStreak = 0.0;

        if (aSeed.x < 0.5) {
          // Each tongue is a folded sheet. The delayed bend carries the gust
          // up its length while the folds below stay attached to the bed.
          float height = 3.5 + 0.75 * sin(angle + 0.65) + 0.38 * sin(t * 1.7 + angle);
          float wind = gust(t - age * 1.15);
          float width = (0.22 + 0.27 * sin(3.14 * age)) * (1.0 - age * 0.88);
          float across = position.x * 2.0 - 1.0;
          float drift = sin(age * 7.8 - t * 2.0);
          float twist = age * (0.18 + 0.42 * wind);
          float fold = age * 6.7 - t * 2.9 + angle + across * 1.65;
          vec2 root = vec2(cos(angle) * 0.52, sin(angle) * 0.34);
          vec2 curl = vec2(sin(fold), cos(fold * 0.9)) * (0.13 + age * 0.36);
          pos.xz = root * (1.0 - age * 0.72) + curl
                 + width * vec2(across, sin(across * 2.7 + fold))
                 + (position.z - 0.5) * width * 0.42;
          pos.y = age * height * (1.0 - wind * age * 0.22);
          pos.x += age * age * (0.62 + 3.55 * wind);
          pos.x += twist * drift + 0.10 * age * sin(age * 13.0 - t * 3.6 + angle);
          pos.y += twist * cos(age * 7.8 - t * 2.0);
          float heat = (1.0 - age) * (0.73 + 0.27 * seed);
          vec3 copper = vec3(0.85, 0.080, 0.013);
          vec3 amber = vec3(1.65, 0.45, 0.048);
          vColor = mix(copper, amber, heat);
          vColor = mix(vColor, vec3(2.4, 1.38, 0.56), smoothstep(0.72, 1.0, heat));
          vAlpha = (0.09 + 0.18 * seed) * (1.0 - smoothstep(0.40, 1.0, age));
          size = (0.021 + 0.031 * seed) * (1.0 - 0.32 * age);
          // A low-opacity veil fills between the fine grains of each fold.
          if (position.z > 0.72) {
            size *= 4.8;
            vAlpha *= 0.105;
            vColor *= vec3(1.0, 0.74, 0.50);
          }
        } else if (aSeed.x < 1.5) {
          // Low clusters of embers extend beyond the foot of the plume.
          float bearing = position.x * TAU;
          float radius = pow(position.y, 0.67);
          pos = vec3(cos(bearing) * radius * 1.45, -0.18 + position.z * 0.18,
                     sin(bearing) * radius * 0.73);
          pos.y += 0.07 * sin(pos.x * 7.0) * cos(pos.z * 9.0);
          float pocket = 0.5 + 0.5 * sin(pos.x * 11.0 + sin(pos.z * 9.0)) * cos(pos.z * 8.0);
          float heat = pocket * (1.0 - 0.68 * radius) + 0.12 * sin(t * 2.1 + bearing);
          vColor = mix(vec3(0.23, 0.011, 0.004), vec3(1.7, 0.42, 0.045), smoothstep(0.2, 0.86, heat));
          vAlpha = (0.33 + seed * 0.5) * (1.0 - smoothstep(0.64, 1.0, radius))
                 * (0.4 + 0.6 * pocket);
          size = 0.018 + 0.046 * seed;
        } else {
          // A few larger flakes peel off after the crest. Their short tapered
          // tails follow the projected tangent, including when the camera orbits.
          bool flake = seed > 0.95;
          float life = flake ? 1.65 + position.z * 0.65 : 2.0 + seed * 1.5;
          float launch = 2.42 + position.y * 1.04;
          float flight = flake ? mod(t - launch, PERIOD) / life : fract(position.y + t / life);
          float h = min(flight, 1.0);
          float wind = gust(t - h * life);
          float vx = 0.34 + wind * (0.84 + aSeed.z * 1.55);
          float vy = 1.15 + position.z * 0.9;
          float z = (position.x - 0.5) * 1.1;
          float lift = flake ? 1.15 + position.z * 1.18 : 0.05;
          pos = vec3((position.x - 0.5) * 1.5 + (flake ? 0.9 : 0.0), lift, z);
          pos += vec3(vx * h * life + 0.48 * h * h, vy * h * life - 0.85 * h * h, h * sin(angle));
          pos.x += 0.18 * h * sin(t * 2.3 + angle);
          velocity = vec3(vx + 0.96 * h / life, vy - 1.7 * h / life, sin(angle) / life);
          vColor = mix(vec3(2.1, 0.83, 0.19), vec3(0.76, 0.075, 0.009), h);
          vAlpha = smoothstep(0.0, 0.08, h) * (1.0 - smoothstep(0.48, 1.0, h));
          vStreak = flake ? 1.0 : 0.35;
          size = flake ? 0.13 + position.z * 0.095 : 0.022 + position.z * 0.045;
        }

        float mobile = aSeed.x == 1.0 ? 0.08 : 1.0;
        vec3 delta = pos - uMouse;
        float influence = exp(-dot(delta, delta) * 1.8) * uMouseStrength * mobile;
        pos += (normalize(delta + 0.001) * 0.24 + uMouseVel * 0.75) * influence;

        float elapsed = uTime - uBurstStart;
        if (elapsed < 2.6) {
          vec3 radial = pos - uBurstOrigin;
          float edge = length(radial) - elapsed * 5.8;
          float wave = exp(-edge * edge * 1.8 - elapsed * 2.4) * uBurstStrength;
          pos += normalize(radial + 0.001) * wave * 0.55 * mobile;
          vColor += vec3(0.55, 0.22, 0.04) * wave;
        }

        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mv;
        vec3 viewVelocity = mat3(modelViewMatrix) * velocity;
        vec2 tangent = viewVelocity.xy + mv.xy * viewVelocity.z / max(0.1, -mv.z);
        vDirection = normalize(vec2(tangent.x, -tangent.y) + 0.0001);
        gl_PointSize = clamp(uPointScale * size / max(0.1, -mv.z), 1.25, 48.0);
      }
    `,fragmentShader:`
      varying vec3 vColor;
      varying float vAlpha, vStreak;
      varying vec2 vDirection;
      void main() {
        vec2 p = gl_PointCoord * 2.0 - 1.0;
        float along = dot(p, vDirection);
        float across = dot(p, vec2(-vDirection.y, vDirection.x));
        float width = mix(1.0, 0.22 + 0.12 * along, vStreak);
        float radius = along * along + across * across / (width * width);
        float edge = max(1.0 - radius, 0.0);
        gl_FragColor = vec4(vColor, vAlpha * edge * edge * (1.0 + vStreak * along));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `}),h=new e(f,m);h.frustumCulled=!1;let g;return{objects:[h],background:1050891,camera:{fov:39,position:[1.05,2.95,8.8],target:[1.05,2.05,0]},uniforms:p,setPointScale(e){p.uPointScale.value=e*c},setPointer(e,t){p.uMouse.value.copy(e),p.uMouseStrength.value=t},setPointerVel(e){p.uMouseVel.value.copy(e)},burst(e,t=3){p.uBurstOrigin.value.copy(e),p.uBurstStart.value=p.uTime.value,p.uBurstStrength.value=t},update(e){let t=g===void 0?0:Math.min(Math.max(e-g,0),.1);g=e,p.uTime.value=e,p.uFlameTime.value+=t*p.uSpeed.value/.4},dispose(){f.dispose(),m.dispose()}}}export{a as t};