import { test, expect, request } from '@playwright/test'
import { describe } from '@vitest/runner'

test.describe('Blog app', () => {
    
    test.beforeEach(async ({page, request}) => {
        await request.post('http:localhost:3003/api/testing/reset')
        await request.post('http://localhost:3003/api/users', {
            data: {
                name: 'Jeffry Chiquito',
                username: 'jeffchiquito',
                password: 'jeffchiquito1'
              }
            })
        
        await page.goto('http://localhost:5173')
    })

    test('login form is show', async ({ page }) => {
        const usernameField = await page.getByTestId('username')
        const passwordField = await page.getByTestId('password')
        await expect(usernameField).toBeVisible()
        await expect(passwordField).toBeVisible()
      })

      test.describe('login tests', () => {

        test.beforeEach(async ({page, request}) => {
            await request.post('http:localhost:3003/api/testing/reset')
            await request.post('http://localhost:3003/api/users', {
                data: {
                    name: 'Jeffry Chiquito',
                    username: 'jeffchiquito',
                    password: 'jeffchiquito1'
                  }
                })
            
            await page.goto('http://localhost:5173')
        })

        test('login successfully', async ({page}) => {
            await page.getByTestId('username').fill('jeffchiquito')
            await page.getByTestId('password').fill('jeffchiquito1')
            await page.getByRole('button', { name: 'login' }).click()
        
            await expect(page.getByText('Jeffry Chiquito logged in')).toBeVisible()
        })

        test('login is not successfull', async ({page}) => {
            await page.getByTestId('username').fill('jeffchiquito')
            await page.getByTestId('password').fill('jeffchiquitoooo')
            await page.getByRole('button', { name: 'login' }).click()
        
            await expect(page.getByText('wrong credentials')).toBeVisible()
        })
      })
    
      test.describe('When logged in', () => {
        test.beforeEach(async ({page, request}) => {
            await request.post('http:localhost:3003/api/testing/reset')
            await request.post('http://localhost:3003/api/users', {
                data: {
                    name: 'Jeffry Chiquito',
                    username: 'jeffchiquito',
                    password: 'jeffchiquito1'
                  }
                })
            await request.post('http://localhost:3003/api/users', {
                    data: {
                        name: 'Jeffry Segundo',
                        username: 'jeff2',
                        password: 'jeff2'
                      }
                    })
            // --- 2. INICIAR SESIÓN (para obtener el TOKEN) ---
            const loginResponse = await request.post('http://localhost:3003/api/login', {
                data: { username: 'jeffchiquito', password: 'jeffchiquito1' }
            });
            await request.post('http://localhost:3003/api/login', {
                data: { username: 'jeff2', password: 'jeff2' }
            });

            const body = await loginResponse.json();
            const userToken = body.token; // Almacenamos el token

            
            await request.post('http://localhost:3003/api/blogs', {
                headers: {
                    // El token debe ir en el encabezado Authorization
                    'Authorization': `Bearer ${userToken}` 
                },
                data: {
                    title: 'Test Title',
                    author: 'Jeffry Chiquito',
                    url: 'jeff.com',
                    likes: 1,
                    user: {
                        username: "jeffchiquito",
                        name: "jeffry Chiquito",
                        id: "6653b47d104cf7c4a3d7355a"
                    },
                }
            });
            await request.post('http://localhost:3003/api/blogs', {
                headers: {
                    // El token debe ir en el encabezado Authorization
                    'Authorization': `Bearer ${userToken}` 
                },
                data: {
                    title: 'Test Title 2',
                    author: 'Jeffry Chiquito',
                    url: 'jeff.com',
                    likes: 4,
                    user: {
                        username: "jeffchiquito",
                        name: "jeffry Chiquito",
                        id: "6653b47d104cf7c4a3d7355a"
                    },
                }
            });
            
            await page.goto('http://localhost:5173')
        })
      
        test('a new blog can be created', async ({ page }) => {
            await page.getByTestId('username').fill('jeffchiquito')
            await page.getByTestId('password').fill('jeffchiquito1')
            await page.getByRole('button', { name: 'login' }).click()
            
            await expect(page.getByText('new blog')).toBeVisible()
        })

        test('a blog can be edited', async ({ page}) =>{
            await page.getByTestId('username').fill('jeffchiquito')
            await page.getByTestId('password').fill('jeffchiquito1')
            await page.getByRole('button', { name: 'login' }).click()
            await page.getByRole('button', { name: 'view' }).click()
            
            const blogContainer = page.getByText('Test Title');
            await expect(blogContainer.getByText('likes 0')).toBeVisible();

            await page.getByRole('button', { name: 'like' }).click()

            await expect(blogContainer.getByText('likes 1')).toBeVisible();
        })

        test('a blog can be deleted', async ({ page}) =>{
            await page.getByTestId('username').fill('jeffchiquito')
            await page.getByTestId('password').fill('jeffchiquito1')
            await page.getByRole('button', { name: 'login' }).click()
            await page.getByRole('button', { name: 'view' }).click()
            await page.getByRole('button', { name: 'remove' }).click()            

            page.on('dialog', dialog => {
                // Opcional: Verificar que el mensaje sea el esperado.
                // console.log(`Diálogo detectado: ${dialog.message()}`); 
                
                // **ACCIÓN CLAVE:** Aceptar el diálogo de confirmación.
                dialog.accept();
            });

            await expect(page.getByText('Test Title')).not.toBeVisible();
        })

        test('blogs ordered by likes', async ({ page}) => {
            await page.getByTestId('username').fill('jeffchiquito')
            await page.getByTestId('password').fill('jeffchiquito1')
            await page.getByRole('button', { name: 'login' }).click()
            
            const firstBlog = page.locator('div.blog').first();
            const firstBlogTitle = await firstBlog.textContent();

        // 2.2. Localizar el segundo blog en la lista
        const secondBlog = page.locator('div.blog').nth(1);
        const secondBlogTitle = await secondBlog.textContent();
        
        // 3. ASERCIÓN: El blog con 4 likes debe ser el primero, el de 1 like el segundo.
        
        // Verifica que el primer elemento contenga el título del blog más gustado
        expect(firstBlogTitle).toContain('Test Title 2');
        
        // Verifica que el segundo elemento contenga el título del blog menos gustado
        expect(secondBlogTitle).toContain('Test Title');

        })

        test.describe('delete just for creator', () => {
            test('creator can delete blog', async ({page}) =>{
                //creator
                await page.getByTestId('username').fill('jeffchiquito')
                await page.getByTestId('password').fill('jeffchiquito1')
                await page.getByRole('button', { name: 'login' }).click()
                await page.getByRole('button', { name: 'view' }).click()
                await expect(page.getByRole('button', { name: 'remove' })).toBeVisible()            
            })

            test('Not creator can not delete blog', async ({page}) =>{
                //creator
                await page.getByTestId('username').fill('jeff2')
                await page.getByTestId('password').fill('jeff2')
                await page.getByRole('button', { name: 'login' }).click()
                await page.getByRole('button', { name: 'view' }).click()
                await expect(page.getByRole('button', { name: 'remove' })).not.toBeVisible()            
            })
        })
        
      })
})