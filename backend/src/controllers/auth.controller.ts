import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';

export class AuthController {
  constructor(private authService: AuthService) {}

  register = async (req: Request, res: Response): Promise<void> => {
    try {
      console.log('Register request body:', req.body);
      const name = req.body.name || req.body.fullName;
      const { email, password } = req.body;

      if (!name || !email || !password) {
        res.status(400).json({ error: 'Name, email, and password are required' });
        return;
      }

      const result = await this.authService.register(name, email, password);
      res.status(201).json(result);
    } catch (error: any) {
      console.error('Registration error details:', error);
      res.status(400).json({ error: error.message || 'Registration failed' });
    }
  };

  login = async (req: Request, res: Response): Promise<void> => {
    try {
      console.log('Login request body:', req.body);
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      const result = await this.authService.login(email, password);
      res.status(200).json(result);
    } catch (error: any) {
      console.error('Login error details:', error);
      res.status(401).json({ error: error.message || 'Invalid credentials' });
    }
  };
}