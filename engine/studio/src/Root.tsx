import {Composition, staticFile} from 'remotion';
import type {CapPlan} from "./engine/Captions";
import {CoffeeBrain, type CoffeeProps} from './coffee/CoffeeBrain';
import {HeartPilot} from './pilot/HeartPilot';
import type {Plan} from './pilot/plan';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="HeartPilot"
				component={HeartPilot}
				durationInFrames={300}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{plan: null, qc: false}}
				calculateMetadata={async ({props}) => {
					const plan: Plan = props.plan ?? (await fetch(staticFile('pilot/plan.json')).then((r) => r.json()));
					return {props: {...props, plan}};
				}}
			/>
			<Composition
				id="CoffeeBrain"
				component={CoffeeBrain}
				durationInFrames={2976}
				fps={60}
				width={1080}
				height={1920}
				defaultProps={{plan: null, qc: false} as CoffeeProps}
				calculateMetadata={async ({props}) => {
					const plan = (props.plan ?? (await fetch(staticFile('coffee/plan.json')).then((r) => r.json()))) as CapPlan & {fps: number};
					const fps = (props as {fps?: number}).fps ?? plan.fps; // preview can override (time-based animation)
					return {props: {...props, plan}, fps, durationInFrames: Math.round((plan.durationMs / 1000) * fps)};
				}}
			/>
		</>
	);
};
