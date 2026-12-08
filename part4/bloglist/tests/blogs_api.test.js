const { test, after, beforeEach, describe } = require('node:test');
const assert = require('node:assert');
const supertest = require('supertest');
const Blog = require('../models/blog');
const helper = require('./test_helper');
const app = require('../app');
const mongoose = require('mongoose');
const User = require('../models/user');

const api = supertest(app);

beforeEach(async () => {
  await Blog.deleteMany({});
  await User.deleteMany({});
});

describe('when there are blogs already', () => {
  beforeEach(async (t) => {
    t.initialUsers = [
      {
        username: 'root',
        name: 'admin',
        password: 'Supersecret123#',
      },
      {
        username: 'foo',
        name: 'User Foo',
        password: 'Supersecret234#',
      },
      {
        username: 'bar',
        name: 'User Bar',
        password: 'Supersecret345#',
      },
    ];

    t.initialBlogs = [
      {
        title: 'Lorem Ipsum',
        author: 'John Doe',
        url: 'https://test-site.info/',
        likes: 42,
        username: 'root',
      },
      {
        title: 'Initial test title foo',
        author: 'Doe John',
        url: 'https://learn-cs.foo/',
        likes: 101,
        username: 'foo',
      },
      {
        title: 'Ipsum Lorem',
        author: 'Doe John',
        url: 'https://learn-cs.test/',
        likes: 199,
        username: 'root',
      },
    ];

    await helper.createUsers(t.initialUsers);
    await helper.createBlogs(t.initialBlogs);
  });

  test('get all blogs succeeds with status code 200', async (t) => {
    const blogsBefore = await helper.blogsInDb();

    const response = await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/);

    await t.test('and returns correct amount', () => {
      assert.strictEqual(response.body.length, t.initialBlogs.length);
    });

    await t.test('and returns correct content and its populated', () => {
      assert.deepStrictEqual(response.body, blogsBefore);
    });
  });

  test('create two blogs with different users succeeds with code 201', async (t) => {
    const newBlogFoo = {
      title: 'A valid blog foo',
      author: 'John Doe',
      url: 'https://test-valid-blog.foo/',
      likes: 99,
    };

    const newBlogBar = {
      title: 'A valid blog bar',
      author: 'John Doe',
      url: 'https://test-valid-blog.bar/',
      likes: 88,
    };

    const blogsBefore = await helper.blogsInDb(false);
    const usersBefore = await helper.usersInDb(false);
    const userFoo = usersBefore.find((u) => u.username === 'foo');
    const userBar = usersBefore.find((u) => u.username === 'bar');
    const tokenFoo = helper.generateToken({
      id: userFoo.id,
      username: userFoo.username,
    });
    const tokenBar = helper.generateToken({
      id: userBar.id,
      username: userBar.username,
    });

    const responseFoo = await api
      .post('/api/blogs')
      .auth(tokenFoo, { type: 'bearer' })
      .send(newBlogFoo)
      .expect(201)
      .expect('Content-Type', /application\/json/);

    const responseBar = await api
      .post('/api/blogs')
      .auth(tokenBar, { type: 'bearer' })
      .send(newBlogBar)
      .expect(201)
      .expect('Content-Type', /application\/json/);

    const blogsAfter = await helper.blogsInDb(true);
    const savedBlogFoo = blogsAfter.find((b) => b.title === newBlogFoo.title);
    const savedBlogBar = blogsAfter.find((b) => b.title === newBlogBar.title);

    await t.test('increases blogs length by 2', () => {
      assert.strictEqual(blogsAfter.length, blogsBefore.length + 2);
    });

    await t.test('is stored with data sent', () => {
      assert.partialDeepStrictEqual(savedBlogFoo, newBlogFoo);
    });

    await t.test("is stored with reference to token's populated user", () => {
      const expectedUser = {
        id: userFoo.id,
        name: userFoo.name,
        username: userFoo.username,
      };
      assert.deepStrictEqual(savedBlogFoo.user, expectedUser);
    });

    await t.test('returns the new blog with data sent', () => {
      assert.partialDeepStrictEqual(responseFoo.body, newBlogFoo);
    });

    await t.test(
      "returns new blog with reference to token's populated user",
      () => {
        const expectedUser = {
          id: userFoo.id,
          name: userFoo.name,
          username: userFoo.username,
        };
        assert.deepStrictEqual(responseFoo.body.user, expectedUser);
      },
    );

    await t.test('returns only the expected properties', () => {
      const expectedKeys = ['author', 'id', 'likes', 'title', 'url', 'user'];
      const actualKeys = Object.keys(responseFoo.body).sort();
      assert.deepStrictEqual(actualKeys, expectedKeys);
    });

    await t.test(
      'and the second blog with a different user returns the correct user',
      () => {
        const expectedUser = {
          id: userBar.id,
          name: userBar.name,
          username: userBar.username,
        };

        assert.deepStrictEqual(responseBar.body.user, expectedUser);
      },
    );

    await t.test(
      'and the second blog with a different user persists the correct user',
      () => {
        const expectedUser = {
          id: userBar.id,
          name: userBar.name,
          username: userBar.username,
        };

        assert.deepStrictEqual(savedBlogBar.user, expectedUser);
      },
    );
  });

  test('create a blog without token fails with code 401', async (t) => {
    const newBlog = {
      title: 'A valid blog',
      author: 'John Doe',
      url: 'https://test-valid-blog.info/',
      likes: 99,
    };

    const blogsBefore = await helper.blogsInDb(false);

    const response = await api
      .post('/api/blogs')
      .send(newBlog)
      .expect(401)
      .expect('Content-Type', /application\/json/);

    const blogsAfter = await helper.blogsInDb(false);

    await t.test('and only returns error message', () => {
      assert.deepStrictEqual(response.body, {
        error: 'Bearer token is required',
      });
    });

    await t.test('and did not change blogs records', () => {
      assert.deepStrictEqual(blogsAfter, blogsBefore);
    });
  });

  test('create a blog with a non-bearer token fails with code 401', async (t) => {
    const newBlog = {
      title: 'A valid blog',
      author: 'John Doe',
      url: 'https://test-valid-blog.info/',
      likes: 99,
    };

    const blogsBefore = await helper.blogsInDb(false);
    const usersBefore = await helper.usersInDb(false);
    const loginUser = usersBefore[1];
    const token = helper.generateToken({
      id: loginUser.id,
      username: loginUser.username,
    });

    const response = await api
      .post('/api/blogs')
      .auth(token)
      .send(newBlog)
      .expect(401)
      .expect('Content-Type', /application\/json/);

    const blogsAfter = await helper.blogsInDb(false);

    await t.test('and only returns error message', () => {
      assert.deepStrictEqual(response.body, {
        error: 'Bearer token is required',
      });
    });

    await t.test('and did not change blogs records', () => {
      assert.deepStrictEqual(blogsAfter, blogsBefore);
    });
  });

  test('create a blog with an invalid token fails with code 401', async (t) => {
    const newBlog = {
      title: 'A valid blog',
      author: 'John Doe',
      url: 'https://test-valid-blog.info/',
      likes: 99,
    };

    const blogsBefore = await helper.blogsInDb(false);
    const usersBefore = await helper.usersInDb(false);
    const loginUser = usersBefore[1];
    const token = helper.generateToken({
      id: loginUser.id,
      username: loginUser.username,
    });
    const originalTokenLength = token.length;
    const nonExistingToken = token
      .substring(0, token.length - 10)
      .padEnd(originalTokenLength, 'z');

    const response = await api
      .post('/api/blogs')
      .auth(nonExistingToken, { type: 'bearer' })
      .send(newBlog)
      .expect(401)
      .expect('Content-Type', /application\/json/);

    const blogsAfter = await helper.blogsInDb(false);

    await t.test('and only returns error message', () => {
      assert.deepStrictEqual(response.body, { error: 'invalid signature' });
    });

    await t.test('and did not change blogs records', () => {
      assert.deepStrictEqual(blogsAfter, blogsBefore);
    });
  });

  test('create a blog with a token without id fails with code 401', async (t) => {
    const newBlog = {
      title: 'A valid blog',
      author: 'John Doe',
      url: 'https://test-valid-blog.info/',
      likes: 99,
    };

    const blogsBefore = await helper.blogsInDb(false);
    const usersBefore = await helper.usersInDb(false);
    const loginUser = usersBefore[1];
    const token = helper.generateToken({ username: loginUser.username });

    const response = await api
      .post('/api/blogs')
      .auth(token, { type: 'bearer' })
      .send(newBlog)
      .expect(401)
      .expect('Content-Type', /application\/json/);

    const blogsAfter = await helper.blogsInDb(false);

    await t.test('and only returns error message', () => {
      assert.deepStrictEqual(response.body, { error: 'invalid token' });
    });

    await t.test('and did not change blogs records', () => {
      assert.deepStrictEqual(blogsAfter, blogsBefore);
    });
  });

  test('create a blog with token associated with non-existing user fails with code 401', async (t) => {
    const newBlog = {
      title: 'A valid blog',
      author: 'John Doe',
      url: 'https://test-valid-blog.info/',
      likes: 99,
    };

    const blogsBefore = await helper.blogsInDb(false);
    const nonExistingUser = {
      id: helper.nonExistingId(),
      username: 'nonexisting',
    };
    const token = helper.generateToken(nonExistingUser);

    const response = await api
      .post('/api/blogs')
      .auth(token, { type: 'bearer' })
      .send(newBlog)
      .expect(401)
      .expect('Content-Type', /application\/json/);

    const blogsAfter = await helper.blogsInDb(false);

    await t.test('and only returns error message', () => {
      assert.deepStrictEqual(response.body, {
        error:
          'current session is invalid. Please login again before continuing',
      });
    });

    await t.test('and did not change blogs records', () => {
      assert.deepStrictEqual(blogsAfter, blogsBefore);
    });
  });

  test('create blog without likes', async (t) => {
    const newBlog = {
      title: 'Blog without likes',
      author: 'John Doe',
      url: 'https://test-without-likes.info/',
    };

    const blogsBefore = await helper.blogsInDb(false);
    const usersBefore = await helper.usersInDb(false);
    const loginUser = usersBefore[1];
    const token = helper.generateToken({
      id: loginUser.id,
      username: loginUser.username,
    });

    const response = await api
      .post('/api/blogs')
      .auth(token, { type: 'bearer' })
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/);

    const blogsAfter = await helper.blogsInDb(true);
    const savedBlog = blogsAfter.find((b) => b.title === newBlog.title);

    await t.test('stores with 0 likes', () => {
      assert.strictEqual(savedBlog.likes, 0);
    });

    await t.test('increases blogs length by 1', () => {
      assert.strictEqual(blogsAfter.length, blogsBefore.length + 1);
    });

    await t.test('is stored with data sent', () => {
      const expectedBlog = { ...newBlog, likes: 0 };
      assert.partialDeepStrictEqual(savedBlog, expectedBlog);
    });

    await t.test("is stored with reference to token's user", () => {
      const expectedUser = {
        id: loginUser.id,
        name: loginUser.name,
        username: loginUser.username,
      };
      assert.deepStrictEqual(savedBlog.user, expectedUser);
    });

    await t.test('returns the new blog with data sent', () => {
      const expectedBlog = { ...newBlog, likes: 0 };
      assert.partialDeepStrictEqual(response.body, expectedBlog);
    });

    await t.test(
      "returns new blog with reference to token's populated user",
      () => {
        const expectedUser = {
          id: loginUser.id,
          name: loginUser.name,
          username: loginUser.username,
        };
        assert.deepStrictEqual(response.body.user, expectedUser);
      },
    );

    await t.test('returns only the expected properties', () => {
      const expectedKeys = ['author', 'id', 'likes', 'title', 'url', 'user'];
      const actualKeys = Object.keys(response.body).sort();
      assert.deepStrictEqual(actualKeys, expectedKeys);
    });
  });

  test('create blog without author succeeds with status 201', async (t) => {
    const newBlog = {
      title: 'Blog without likes',
      url: 'https://test-without-author.info/',
      likes: 99,
    };

    const blogsBefore = await helper.blogsInDb(false);
    const usersBefore = await helper.usersInDb(false);
    const loginUser = usersBefore[1];
    const token = helper.generateToken({
      id: loginUser.id,
      username: loginUser.username,
    });

    const response = await api
      .post('/api/blogs')
      .auth(token, { type: 'bearer' })
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/);

    const blogsAfter = await helper.blogsInDb(true);
    const savedBlog = blogsAfter.find((b) => b.title === newBlog.title);

    await t.test('increases blogs length by 1', () => {
      assert.strictEqual(blogsAfter.length, blogsBefore.length + 1);
    });

    await t.test('is stored with data sent', () => {
      assert.partialDeepStrictEqual(savedBlog, newBlog);
    });

    await t.test("is stored with reference to token's populated user", () => {
      const expectedUser = {
        id: loginUser.id,
        name: loginUser.name,
        username: loginUser.username,
      };
      assert.deepStrictEqual(savedBlog.user, expectedUser);
    });

    await t.test('returns the new blog with data sent', () => {
      assert.partialDeepStrictEqual(response.body, newBlog);
    });

    await t.test(
      "returns new blog with reference to token's populated user",
      () => {
        const expectedUser = {
          id: loginUser.id,
          name: loginUser.name,
          username: loginUser.username,
        };
        assert.deepStrictEqual(response.body.user, expectedUser);
      },
    );

    await t.test(
      'returns only the expected properties, without author property',
      () => {
        const expectedKeys = ['id', 'likes', 'title', 'url', 'user'];
        const actualKeys = Object.keys(response.body).sort();
        assert.deepStrictEqual(actualKeys, expectedKeys);
      },
    );
  });

  test('create blog without title fails with 400 status code', async (t) => {
    const blogsBefore = await helper.blogsInDb(false);
    const usersBefore = await helper.usersInDb(false);
    const loginUser = usersBefore[1];
    const token = helper.generateToken({
      id: loginUser.id,
      username: loginUser.username,
    });

    const newBlog = {
      author: 'Without title',
      url: 'https://test-without-title.info/',
      likes: 99,
    };

    const response = await api
      .post('/api/blogs')
      .auth(token, { type: 'bearer' })
      .send(newBlog)
      .expect(400);

    const blogsAfter = await helper.blogsInDb(false);

    await t.test('without storing it', () => {
      assert.deepStrictEqual(blogsAfter, blogsBefore);
    });

    await t.test('returns only the expected error message', () => {
      const expectedResponse = { error: 'title and url are required' };
      assert.deepStrictEqual(response.body, expectedResponse);
    });
  });

  test('without url fails with 400 status code', async (t) => {
    const blogsBefore = await helper.blogsInDb(false);
    const usersBefore = await helper.usersInDb(false);
    const loginUser = usersBefore[1];
    const token = helper.generateToken({
      id: loginUser.id,
      username: loginUser.username,
    });

    const newBlog = {
      title: 'Without url',
      author: 'John Doe',
      likes: 99,
    };

    const response = await api
      .post('/api/blogs')
      .auth(token, { type: 'bearer' })
      .send(newBlog)
      .expect(400);

    const blogsAfter = await helper.blogsInDb(false);

    await t.test('without storing it', () => {
      assert.deepStrictEqual(blogsAfter, blogsBefore);
    });

    await t.test('returns only the expected error message', () => {
      const expectedResponse = { error: 'title and url are required' };
      assert.deepStrictEqual(response.body, expectedResponse);
    });
  });

  test('update a blog with valid id and data succeeds with status code 200', async (t) => {
    const blogsBefore = await helper.blogsInDb(false);
    const randomBlog = helper.getRandom(blogsBefore);
    const changedBlog = { ...randomBlog, likes: randomBlog.likes + 1 };
    const response = await api
      .put(`/api/blogs/${randomBlog.id}`)
      .send(changedBlog)
      .expect(200)
      .expect('Content-Type', /application\/json/);

    const blogsAfter = await helper.blogsInDb(false);

    await t.test('and it returns the updated blog', () => {
      assert.deepStrictEqual(response.body, changedBlog);
    });

    await t.test('and the change is persisted', () => {
      const updatedBlog = blogsAfter.find((b) => b.id === changedBlog.id);
      assert.deepStrictEqual(updatedBlog, changedBlog);
    });

    await t.test('and the blogs length is maintained', () => {
      assert.strictEqual(blogsAfter.length, blogsBefore.length);
    });
  });

  test('update a blog with id of a non-existing blog fails with code 404', async (t) => {
    const blogsBefore = await helper.blogsInDb(false);
    const randomBlog = helper.getRandom(blogsBefore);
    const changedBlog = { ...randomBlog, likes: randomBlog.likes + 1 };
    const nonExistingId = helper.nonExistingId();

    const response = await api
      .put(`/api/blogs/${nonExistingId}`)
      .send(changedBlog)
      .expect(404);

    const blogsAfter = await helper.blogsInDb(false);

    await t.test('and returns nothing', () => {
      assert.deepStrictEqual(response.body, {});
    });

    await t.test('and nothing is changed in db', () => {
      assert.deepStrictEqual(blogsAfter, blogsBefore);
    });
  });

  test('delete a blog with valid id and token succeeds with status code 204', async (t) => {
    const blogsBefore = await helper.blogsInDb(false);
    const usersBefore = await helper.usersInDb(false);
    const userFoo = usersBefore.find((u) => u.username === 'foo');
    const blogFoo = blogsBefore.find(
      (b) => b.title === 'Initial test title foo',
    );
    const token = helper.generateToken({
      id: userFoo.id,
      username: userFoo.username,
    });

    const response = await api
      .delete(`/api/blogs/${blogFoo.id}`)
      .auth(token, { type: 'bearer' })
      .expect(204);

    const blogsAfter = await helper.blogsInDb(false);

    await t.test('and the blog length is decreased by 1 in db', () => {
      assert.strictEqual(blogsAfter.length, blogsBefore.length - 1);
    });

    await t.test('and its not stored anymore', () => {
      const removedBlog = blogsAfter.some((b) => b.id === blogFoo.id);
      assert.strictEqual(removedBlog, false);
    });

    await t.test('and it returns nothing', () => {
      assert.deepStrictEqual(response.body, {});
    });
  });

  test('delete a blog without token fails with code 401', async (t) => {
    const blogsBefore = await helper.blogsInDb(false);
    const blogFoo = blogsBefore.find(
      (b) => b.title === 'Initial test title foo',
    );

    const response = await api.delete(`/api/blogs/${blogFoo.id}`).expect(401);

    const blogsAfter = await helper.blogsInDb(false);

    await t.test('and only returns the error message', () => {
      assert.deepStrictEqual(response.body, {
        error: 'Bearer token is required',
      });
    });

    await t.test('and nothing is changed in db', () => {
      assert.deepStrictEqual(blogsAfter, blogsBefore);
    });
  });

  test('delete a blog with a non-bearer token fails with code 401', async (t) => {
    const blogsBefore = await helper.blogsInDb(false);
    const usersBefore = await helper.usersInDb(false);
    const userFoo = usersBefore.find((u) => u.username === 'foo');
    const blogFoo = blogsBefore.find(
      (b) => b.title === 'Initial test title foo',
    );
    const token = helper.generateToken({
      id: userFoo.id,
      username: userFoo.username,
    });

    const response = await api
      .delete(`/api/blogs/${blogFoo.id}`)
      .auth(token)
      .expect(401);

    const blogsAfter = await helper.blogsInDb(false);

    await t.test('and only returns the error message', () => {
      assert.deepStrictEqual(response.body, {
        error: 'Bearer token is required',
      });
    });

    await t.test('and nothing is changed in db', () => {
      assert.deepStrictEqual(blogsAfter, blogsBefore);
    });
  });

  test('delete a blog with invalid token fails with code 401', async (t) => {
    const blogsBefore = await helper.blogsInDb(false);
    const usersBefore = await helper.usersInDb(false);
    const userFoo = usersBefore.find((u) => u.username === 'foo');
    const blogFoo = blogsBefore.find(
      (b) => b.title === 'Initial test title foo',
    );
    const token = helper.generateToken({
      id: userFoo.id,
      username: userFoo.username,
    });
    const originalTokenLength = token.length;
    const nonExistingToken = token
      .substring(0, token.length - 10)
      .padEnd(originalTokenLength, 'z');

    const response = await api
      .delete(`/api/blogs/${blogFoo.id}`)
      .auth(nonExistingToken, { type: 'bearer' })
      .expect(401);

    const blogsAfter = await helper.blogsInDb(false);

    await t.test('and only returns the error message', () => {
      assert.deepStrictEqual(response.body, { error: 'invalid signature' });
    });

    await t.test('and nothing is changed in db', () => {
      assert.deepStrictEqual(blogsAfter, blogsBefore);
    });
  });

  test('delete a blog with a token without id fails with code 401', async (t) => {
    const blogsBefore = await helper.blogsInDb(false);
    const usersBefore = await helper.usersInDb(false);
    const userFoo = usersBefore.find((u) => u.username === 'foo');
    const blogFoo = blogsBefore.find(
      (b) => b.title === 'Initial test title foo',
    );
    const token = helper.generateToken({ username: userFoo.username });

    const response = await api
      .delete(`/api/blogs/${blogFoo.id}`)
      .auth(token, { type: 'bearer' })
      .expect(401);

    const blogsAfter = await helper.blogsInDb(false);

    await t.test('and only returns the error message', () => {
      assert.deepStrictEqual(response.body, { error: 'invalid token' });
    });

    await t.test('and nothing is changed in db', () => {
      assert.deepStrictEqual(blogsAfter, blogsBefore);
    });
  });

  test('delete a blog using a token that did not matches respective user fails with code 404', async (t) => {
    const blogsBefore = await helper.blogsInDb(false);
    const usersBefore = await helper.usersInDb(false);
    const userRoot = usersBefore.find((u) => u.username === 'root');
    const userFoo = usersBefore.find((u) => u.username === 'foo');
    const blogFoo = blogsBefore.find((b) => b.user === userFoo.id);
    const tokenRoot = helper.generateToken({
      id: userRoot.id,
      username: userRoot.username,
    });

    const response = await api
      .delete(`/api/blogs/${blogFoo.id}`)
      .auth(tokenRoot, { type: 'bearer' })
      .expect(404);

    const blogsAfter = await helper.blogsInDb(false);

    await t.test('and returns nothing', () => {
      assert.deepStrictEqual(response.body, {});
    });

    await t.test('and nothing is changed in db', () => {
      assert.deepStrictEqual(blogsAfter, blogsBefore);
    });
  });

  test('delete a non-existing blog fails with code 404', async (t) => {
    const blogsBefore = await helper.blogsInDb(false);
    const usersBefore = await helper.usersInDb(false);
    const userRoot = usersBefore.find((u) => u.username === 'root');
    const tokenRoot = helper.generateToken({
      id: userRoot.id,
      username: userRoot.username,
    });
    const nonExistingBlogId = helper.nonExistingId();

    const response = await api
      .delete(`/api/blogs/${nonExistingBlogId}`)
      .auth(tokenRoot, { type: 'bearer' })
      .expect(404);

    const blogsAfter = await helper.blogsInDb(false);

    await t.test('and returns nothing', () => {
      assert.deepStrictEqual(response.body, {});
    });

    await t.test('and nothing is changed in db', () => {
      assert.deepStrictEqual(blogsAfter, blogsBefore);
    });
  });
});

describe('when there is no blogs', () => {
  beforeEach(async (t) => {
    t.initialUsers = [
      {
        username: 'root',
        name: 'admin',
        password: 'Supersecret123#',
      },
      {
        username: 'foo',
        name: 'User Foo',
        password: 'Supersecret234#',
      },
    ];

    await helper.createUsers(t.initialUsers);
  });

  test('get all blogs succeeds with code 200', async (t) => {
    const response = await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/);

    await t.test('and only returns an empty list', () => {
      assert.deepStrictEqual(response.body, []);
    });
  });
});

after(async () => {
  await mongoose.connection.close();
});
