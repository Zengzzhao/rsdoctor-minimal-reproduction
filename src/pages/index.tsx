import type { NextPage } from 'next';

function formatBuildStep(step: string): string {
  return `Observed step: ${step}`;
}

const HomePage: NextPage = () => {
  return (
    <main>
      <p className="eyebrow">Rsdoctor minimal reproduction</p>
      <h1>Loader pitch and normal execution</h1>
      <p>
        {formatBuildStep(
          'select the normal next-swc-loader entry and open Loader Details',
        )}
      </p>
      <dl>
        <div>
          <dt>Pitch</dt>
          <dd>Expected to have no transformed source</dd>
        </div>
        <div>
          <dt>Normal</dt>
          <dd>Expected to show its input and output diff</dd>
        </div>
      </dl>
    </main>
  );
};

export default HomePage;
