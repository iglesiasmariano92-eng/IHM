import { registerSource } from './GlucoseSource';
import { DemoSource } from './DemoSource';

registerSource(new DemoSource());

export { getSource } from './GlucoseSource';
export type { GlucoseSource } from './GlucoseSource';
