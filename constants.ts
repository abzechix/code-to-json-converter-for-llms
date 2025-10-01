
import type { FileSystemNode } from './types';

export const MOCK_FILE_SYSTEM: FileSystemNode[] = [
  {
    type: 'folder',
    name: 'features',
    children: [
      {
        type: 'folder',
        name: 'auth',
        children: [
          {
            type: 'folder',
            name: 'data',
            children: [
              {
                type: 'folder',
                name: 'datasources',
                children: [
                  {
                    type: 'file',
                    name: 'auth_remote_datasource.dart',
                    content: `
class AuthRemoteDataSource {
  Future<void> login(String email, String password) async {
    // Simulate network request
    await Future.delayed(const Duration(seconds: 1));
    if (email == 'test@test.com' && password == 'password') {
      return;
    }
    throw Exception('Failed to login');
  }
}
                    `.trim(),
                  },
                ],
              },
            ],
          },
          {
            type: 'folder',
            name: 'domain',
            children: [
              {
                type: 'folder',
                name: 'repositories',
                children: [
                  {
                    type: 'file',
                    name: 'auth_repository.dart',
                    content: `
import '../entities/user.dart';

abstract class AuthRepository {
  Future<User> login(String email, String password);
  Future<void> logout();
}
                    `.trim(),
                  },
                ],
              },
              {
                type: 'folder',
                name: 'entities',
                children: [
                  {
                    type: 'file',
                    name: 'user.dart',
                    content: `
class User {
  final String id;
  final String name;
  final String email;

  User({required this.id, required this.name, required this.email});
}
                    `.trim(),
                  },
                ],
              },
            ],
          },
          {
            type: 'file',
            name: 'auth_service.dart',
            content: `
class AuthService {
  // Service logic here
}
            `.trim()
          }
        ],
      },
      {
        type: 'folder',
        name: 'user_profile',
        children: [
           {
                type: 'file',
                name: 'profile_screen.dart',
                content: `
import 'package:flutter/material.dart';

class ProfileScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Profile'),
      ),
      body: Center(
        child: Text('User Profile Screen'),
      ),
    );
  }
}
                `.trim(),
            },
        ]
      }
    ],
  },
  {
    type: 'file',
    name: 'main.dart',
    content: `
import 'package:flutter/material.dart';

void main() {
  runApp(MyApp());
}

class MyApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Flutter Demo',
      theme: ThemeData(
        primarySwatch: Colors.blue,
      ),
      home: Text('Home Page'),
    );
  }
}
    `.trim(),
  },
  {
    type: 'file',
    name: 'README.md',
    content: '# Project Readme\n\nThis is a sample project to demonstrate the code to JSON converter.',
  },
];
