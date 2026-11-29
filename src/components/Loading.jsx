import { Spinner } from './ui/spinner';

const Loading = () => (
  <div className="flex min-h-64 items-center justify-center" role="status" aria-label="Loading page">
    <Spinner className="size-8 text-primary" />
  </div>
);

export default Loading;
