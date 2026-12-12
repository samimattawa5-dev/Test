import {Composition, staticFile} from 'remotion';
import {HeartPilot} from './pilot/HeartPilot';
import type {Plan} from './pilot/plan';

export const RemotionRoot: React.FC = () => {
	return (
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
	);
};
