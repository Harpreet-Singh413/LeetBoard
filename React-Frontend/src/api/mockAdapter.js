let mockStats = {
  id: 1,
  leetcodeUsername: '05FwixNrTF',
  totalCount: 158,
  easyCount: 55,
  mediumCount: 89,
  hardCount: 14,
  lastSync: new Date().toISOString(),
  user: {
    id: 1,
    username: 'Harpreet Singh',
    email: 'harpreetsinghbassan0307@gmail.com',
    course: 'BCA',
    semester: 4,
    onboarded: true,
  },
};

const mockLeaderboard = [
  {
    id: 1,
    leetcodeUsername: '05FwixNrTF',
    totalCount: 158,
    easyCount: 55,
    mediumCount: 89,
    hardCount: 14,
    user: { username: 'Harpreet Singh', course: 'BCA', semester: 4 },
  },
  {
    id: 2,
    leetcodeUsername: 'algo_rhythm',
    totalCount: 142,
    easyCount: 60,
    mediumCount: 70,
    hardCount: 12,
    user: { username: 'Aarav Sharma', course: 'BCA', semester: 4 },
  },
  {
    id: 3,
    leetcodeUsername: 'dp_ninja',
    totalCount: 119,
    easyCount: 48,
    mediumCount: 61,
    hardCount: 10,
    user: { username: 'Simran Kaur', course: 'B.Tech CSE', semester: 6 },
  },
];

function parseBody(data) {
  if (!data) return {};
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
}

export default async function mockAdapter(config) {
  const method = (config.method || 'get').toLowerCase();
  const url = config.url || '';
  const body = parseBody(config.data);

  // Brief delay to mirror loading states cleanly
  await new Promise((resolve) => setTimeout(resolve, 120));

  let data;

  if (method === 'get' && url === '/stats/me') {
    data = structuredClone(mockStats);
  } else if (method === 'post' && url === '/stats/sync') {
    mockStats = {
      ...mockStats,
      lastSync: new Date().toISOString(),
    };
    data = structuredClone(mockStats);
  } else if (method === 'patch' && url === '/stats/me/semester') {
    mockStats = {
      ...mockStats,
      user: { ...mockStats.user, semester: Number(body.semester) },
    };
    data = structuredClone(mockStats);
  } else if (method === 'patch' && url === '/stats/me/course') {
    mockStats = {
      ...mockStats,
      user: { ...mockStats.user, course: String(body.course || '').trim() },
    };
    data = structuredClone(mockStats);
  } else if (method === 'get' && url === '/stats/leaderboard') {
    data = structuredClone(mockLeaderboard);
  } else {
    return Promise.reject({
      message: `No mock handler for ${method.toUpperCase()} ${url}`,
      config,
      response: { status: 404, statusText: 'Not Found', headers: {}, config, data: {} },
    });
  }

  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
    request: {},
  };
}
