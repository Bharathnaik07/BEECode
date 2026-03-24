import java.util.*;

public class Solution {
    public static int numSquares(int n) {
        Queue<int[]> queue = new LinkedList<>();
        boolean[] visited = new boolean[n + 1];
        queue.offer(new int[]{n, 0});
        visited[n] = true;
        
        while (!queue.isEmpty()) {
            int[] curr = queue.poll();
            int num = curr[0];
            int step = curr[1];
            
            if (num == 0) return step;
            
            for (int i = 1; i * i <= num; i++) {
                int next = num - i * i;
                if (!visited[next]) {
                    visited[next] = true;
                    queue.offer(new int[]{next, step + 1});
                }
            }
        }
        return n;
    }

    public static void main(String[] args) {
        System.out.println(numSquares(7));
        System.out.println(numSquares(2));
    }
}
