public class Solution {
    public static int countEven(int[] arr) {
        int count = 0;
        for (int x : arr) {
            if (x % 2 == 0) {
                count++;
            }
        }
        return count;
    }

    public static void main(String[] args) {
        int[] arr = {1, 2, 3, 4, 5, 6};
        System.out.println(countEven(arr));
    }
}
