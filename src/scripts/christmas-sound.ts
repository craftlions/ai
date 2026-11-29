const BPM = 126;
const EIGHTH = 60 / BPM / 2;
const STEPS = 16 * 8;

const LOOKAHEAD = 0.2;
const INTERVAL = 50;

const VOLUME = 0.5;
const FADE = 0.15;

type Note = readonly [pitch: number, length: number];

const C = 72;
const D = 74;
const E = 76;
const F = 77;
const G = 79;
const jingleBells: Note[] = [
	[E, 2],
	[E, 2],
	[E, 4],
];
const jingleAllTheWay: Note[] = [
	[E, 2],
	[G, 2],
	[C, 3],
	[D, 1],
	[E, 8],
];
const ohWhatFunItIs: Note[] = [
	[F, 2],
	[F, 2],
	[F, 3],
	[F, 1],
];
const toRideInA: Note[] = [
	[F, 2],
	[E, 2],
	[E, 2],
	[E, 1],
	[E, 1],
];
const oneHorseOpenSleighHey: Note[] = [
	[E, 2],
	[D, 2],
	[D, 2],
	[E, 2],
	[D, 4],
	[G, 4],
];
const oneHorseOpenSleigh: Note[] = [
	[G, 2],
	[G, 2],
	[F, 2],
	[D, 2],
	[C, 8],
];
const melody = [
	...jingleBells,
	...jingleBells,
	...jingleAllTheWay,
	...ohWhatFunItIs,
	...toRideInA,
	...oneHorseOpenSleighHey,
	...jingleBells,
	...jingleBells,
	...jingleAllTheWay,
	...ohWhatFunItIs,
	...toRideInA,
	...oneHorseOpenSleigh,
];

const bass: readonly (readonly [number, number])[] = [
	[48, 43],
	[48, 43],
	[48, 43],
	[48, 43],
	[41, 48],
	[48, 43],
	[50, 45],
	[43, 50],
	[48, 43],
	[48, 43],
	[48, 43],
	[48, 43],
	[41, 48],
	[48, 43],
	[43, 50],
	[48, 43],
];

function byStep(notes: readonly Note[]) {
	const map = new Map<number, Note>();
	let step = 0;
	for (const note of notes) {
		map.set(step, note);
		step += note[1];
	}
	return map;
}
const melodyAt = byStep(melody);

const BELL_PARTIALS = [
	[1, 1, 1.4],
	[2.76, 0.4, 0.6],
	[5.4, 0.18, 0.3],
	[8.93, 0.08, 0.15],
] as const;

const frequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export function createChristmasSound() {
	let ctx: AudioContext | undefined;
	let noise: AudioBuffer | undefined;
	let bus: DynamicsCompressorNode | undefined;
	let output: GainNode | undefined;
	let timer: ReturnType<typeof setInterval> | undefined;
	let step = 0;
	let nextTime = 0;

	function envelope(
		audio: AudioContext,
		time: number,
		peak: number,
		decay: number,
	) {
		const gain = audio.createGain();
		gain.gain.setValueAtTime(0, time);
		gain.gain.linearRampToValueAtTime(peak, time + 0.004);
		gain.gain.exponentialRampToValueAtTime(0.0001, time + decay);
		return gain;
	}

	function bell(
		audio: AudioContext,
		out: AudioNode,
		time: number,
		midi: number,
	) {
		const base = frequency(midi);
		for (const [ratio, level, decay] of BELL_PARTIALS) {
			const osc = new OscillatorNode(audio, { frequency: base * ratio });
			const gain = envelope(audio, time, level * 0.22, decay);
			osc.connect(gain).connect(out);
			osc.start(time);
			osc.stop(time + decay);
		}
	}

	function bassNote(
		audio: AudioContext,
		out: AudioNode,
		time: number,
		midi: number,
	) {
		const osc = new OscillatorNode(audio, {
			type: "triangle",
			frequency: frequency(midi),
		});
		const gain = envelope(audio, time, 0.28, EIGHTH * 3);
		osc.connect(gain).connect(out);
		osc.start(time);
		osc.stop(time + EIGHTH * 3);
	}

	function sleighBells(
		audio: AudioContext,
		out: AudioNode,
		time: number,
		accent: boolean,
	) {
		if (!noise) return;
		const source = new AudioBufferSourceNode(audio, { buffer: noise });
		const filter = new BiquadFilterNode(audio, {
			type: "bandpass",
			frequency: 7000 + Math.random() * 2000,
			Q: 1.2,
		});
		const gain = envelope(audio, time, accent ? 0.16 : 0.08, 0.12);
		source.connect(filter).connect(gain).connect(out);
		source.start(time, Math.random() * 0.8, 0.15);
	}

	function scheduleStep(audio: AudioContext, out: AudioNode, time: number) {
		const note = melodyAt.get(step);
		if (note) bell(audio, out, time, note[0]);

		const beat = step % 8;
		const chord = bass[Math.floor(step / 8)];
		if (chord && beat === 0) bassNote(audio, out, time, chord[0]);
		if (chord && beat === 4) bassNote(audio, out, time, chord[1]);

		sleighBells(audio, out, time, beat % 2 === 0);
	}

	function tick() {
		if (!ctx || !output) return;
		while (nextTime < ctx.currentTime + LOOKAHEAD) {
			scheduleStep(ctx, output, nextTime);
			nextTime += EIGHTH;
			step = (step + 1) % STEPS;
		}
	}

	function onVisibilityChange() {
		if (!ctx || !timer) return;
		if (document.hidden) void ctx.suspend();
		else void ctx.resume();
	}

	function start() {
		if (timer) return;
		if (!ctx) {
			ctx = new AudioContext({ latencyHint: "interactive" });
			bus = new DynamicsCompressorNode(ctx);
			bus.connect(ctx.destination);
			noise = new AudioBuffer({
				length: ctx.sampleRate,
				sampleRate: ctx.sampleRate,
			});
			const data = noise.getChannelData(0);
			for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
		}
		void ctx.resume();

		output = new GainNode(ctx, { gain: 0 });
		output.connect(bus ?? ctx.destination);
		output.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + FADE);

		step = 0;
		nextTime = ctx.currentTime + 0.05;
		tick();
		timer = setInterval(tick, INTERVAL);
		document.addEventListener("visibilitychange", onVisibilityChange);
	}

	function stop() {
		if (!timer || !ctx || !output) return;
		clearInterval(timer);
		timer = undefined;
		document.removeEventListener("visibilitychange", onVisibilityChange);

		const audio = ctx;
		const fading = output;
		output = undefined;
		fading.gain.cancelScheduledValues(audio.currentTime);
		fading.gain.setValueAtTime(fading.gain.value, audio.currentTime);
		fading.gain.linearRampToValueAtTime(0, audio.currentTime + FADE);
		setTimeout(
			() => {
				fading.disconnect();
				if (!timer) void audio.suspend();
			},
			FADE * 1000 + 50,
		);
	}

	return {
		start,
		stop,
		get playing() {
			return timer !== undefined;
		},
	};
}
