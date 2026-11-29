export default {
  routes: [
    {
      method: 'POST',
      path: '/staff-sync',
      handler: 'staff-sync.sync',
      config: {
        auth: false,
      },
    },
  ],
};
