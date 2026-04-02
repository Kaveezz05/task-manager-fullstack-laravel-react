<?php

namespace Tests\Feature;

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TaskApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Sanctum::actingAs(User::factory()->create());
    }

    public function test_it_lists_tasks_with_search_and_status_filters(): void
    {
        Task::create([
            'title' => 'Write proposal',
            'description' => 'Client-facing draft',
            'status' => 'pending',
        ]);

        Task::create([
            'title' => 'Ship release',
            'description' => 'Production deployment',
            'status' => 'completed',
        ]);

        $response = $this->getJson('/api/tasks?search=ship&status=completed');

        $response
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.title', 'Ship release');
    }

    public function test_it_can_create_update_and_delete_a_task(): void
    {
        $createResponse = $this->postJson('/api/tasks', [
            'title' => 'Plan sprint',
            'description' => 'Prepare backlog',
            'status' => 'pending',
            'due_date' => '2026-04-15',
        ]);

        $taskId = $createResponse->json('id');

        $createResponse
            ->assertCreated()
            ->assertJsonPath('title', 'Plan sprint')
            ->assertJsonPath('due_date', '2026-04-15');

        $this->putJson("/api/tasks/{$taskId}", [
            'title' => 'Plan sprint review',
            'status' => 'completed',
        ])
            ->assertOk()
            ->assertJsonPath('title', 'Plan sprint review')
            ->assertJsonPath('status', 'completed');

        $this->deleteJson("/api/tasks/{$taskId}")
            ->assertOk()
            ->assertJsonPath('message', 'Deleted');

        $this->assertDatabaseMissing('tasks', ['id' => $taskId]);
    }
}
