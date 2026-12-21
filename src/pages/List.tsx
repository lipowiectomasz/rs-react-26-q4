import { Outlet } from '@tanstack/react-router';

const List = () => (
  <section aria-labelledby="list-heading">
    <h2 id="list-heading">List</h2>
    <Outlet />
  </section>
);

export default List;
