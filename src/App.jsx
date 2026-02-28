import Layout from './components/Layout';
import DancingCat from './components/DancingCat';
import AnimationControls from './components/AnimationControls';
import { useAnimation } from './hooks/useAnimation';

function App() {
  const {
    isPlaying,
    speed,
    speedDuration,
    danceMode,
    danceModes,
    toggle,
    changeSpeed,
    setDanceMode,
  } = useAnimation();

  return (
    <Layout>
      <DancingCat
        isPlaying={isPlaying}
        danceMode={danceMode}
        speedDuration={speedDuration}
      />
      <AnimationControls
        isPlaying={isPlaying}
        speed={speed}
        danceMode={danceMode}
        danceModes={danceModes}
        onToggle={toggle}
        onSpeedChange={changeSpeed}
        onDanceModeChange={setDanceMode}
      />
    </Layout>
  );
}

export default App;
